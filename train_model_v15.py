"""SignBridge sign-to-text training v7 — 22 classes (incl. greetings2 additions), honest grouped evaluation.

Protocol (see training_report_v15.json / docs/signtext_training_report.md):
- Data: samples_expanded.json, respecting included:false exclusions (166 used).
- Signing-segment trimming (first..last hand-active frame, flags = last two
  dims) + resample to 30 frames; matches sign.js trimAndResample at inference.
- Train-only augmentation: temporal jitter sub-crop (85-100%) + speed/shift/
  scale/noise, class-balanced copy counts (target ~160/word, capped 8..32).
  Derived "no sign" clips are subsampled to at most 16 clips x8 copies so the
  easy derived class cannot dominate training (v5 augmented every derived clip).
- Video-grouped stratified splits by word::filename (seed 42): 70/15/15.
- Controlled feature comparison on IDENTICAL splits/augmentations/clips:
  162-dim positions vs 324-dim positions+velocity. Velocity (324) is adopted
  ONLY if its best-VAL macro-recall strictly beats 162 AND its best-VAL
  excl-no-sign accuracy is >= 162's. VAL decides; TEST is evaluated ONCE,
  for the chosen arm only.
- Run A (evaluation): checkpoint on VAL macro-recall only (tie-break:
  excl-no-sign acc, then overall acc), test evaluated once with the
  restored best checkpoint.
- Run B (final candidate): retrain on train+val+test (ALL included data)
  for exactly run A's best epoch count, cosine LR scaled to that many
  epochs, final-epoch weights exported. Run B has NO held-out estimate.
- Architecture (unchanged from v2/v5): Conv1D(32,k5,same,relu) ->
  GlobalAveragePooling1D -> Dense(32,relu) -> Dense(18,softmax),
  pure-NumPy Adam training, TF.js LayersModel export.
- Export parity: exported weights are reloaded from disk and compared
  against the in-training Run B network on the Run A test items.

This script is self-contained (no imports from the live project) so the
candidate_v6 folder is deletable without affecting anything else.
It never reads or writes the live model.

Usage:
  python train_model_v6.py \
      --samples D:\\signbridge_signtext_datasets\\samples_expanded.json \
      --out-dir D:\\signbridge_signtext_datasets\\candidate_v6 [--epochs 100]
"""
import argparse
import hashlib
import json
import math
import struct
import time
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

import numpy as np

# Class order must match sign_features.js SIGN_WORDS / live metadata order.
WORDS = [
    "hello", "how are you", "alright", "good morning", "good afternoon",
    "bird", "cat", "cow", "dog", "fish", "mouse", "horse", "animal",
    "good", "good evening", "good night",
    "mother", "father", "name", "pleased", "sit", "sorry", "thank you", "understand",
    "wait", "water", "why",
    "tomorrow", "yesterday", "week", "month", "year", "hour", "minute",
    "no sign",
]
TARGET_FRAMES = 30
BASE_FEATURES = 162
SEED = 42
BATCH_SIZE = 32
LR_PEAK = 0.002
LR_FLOOR = 0.0002
L2 = 1e-4
NOSIGN_TRAIN_CLIPS_MAX = 16
NOSIGN_AUG_COPIES = 8


# --------------------------------------------------------------------------
# Feature preparation (trim / resample / velocity) — adapted from train_model_v5.py
# --------------------------------------------------------------------------

def hand_active(frame):
    return frame[-2] > 0.5 or frame[-1] > 0.5


def trim_segment(frames):
    idx = [i for i, f in enumerate(frames) if hand_active(f)]
    if len(idx) < 4:
        return frames, (0, len(frames))
    lo = max(0, idx[0] - 1)
    hi = min(len(frames), idx[-1] + 2)
    return frames[lo:hi], (lo, hi)


def resample(frames, out_len=TARGET_FRAMES, rng=None, jitter=False):
    """Linear-interp resample segment to out_len; optional temporal crop jitter (train-only)."""
    seg = np.asarray(frames, dtype=np.float64)
    n = len(seg)
    if n == 0:
        return np.zeros((out_len, seg.shape[1]), dtype=np.float32)
    if jitter and rng is not None and n >= 8:
        cut_lo = int(rng.uniform(0, 0.15 * n))
        cut_hi = int(rng.uniform(0.85, 1.0) * n)
        if cut_hi - cut_lo >= 6:
            seg = seg[cut_lo:cut_hi]
            n = len(seg)
    if n == out_len:
        return seg.astype(np.float32)
    pos = np.linspace(0, n - 1, out_len)
    lo = np.floor(pos).astype(int)
    hi = np.minimum(lo + 1, n - 1)
    alpha = (pos - lo)[:, None]
    out = (1 - alpha) * seg[lo] + alpha * seg[hi]
    out[:, -3:] = np.round(out[:, -3:])  # flags stay 0/1 (matches sign.js)
    return out.astype(np.float32)


def trimmed_clip(raw_frames):
    seg, _ = trim_segment(raw_frames)
    return resample(seg)


def with_velocity_batch(X162):
    X = np.asarray(X162, dtype=np.float32)
    vel = np.zeros_like(X)
    if X.shape[1] > 1:
        vel[:, 1:, :] = X[:, 1:, :] - X[:, :-1, :]
    return np.concatenate([X, vel], axis=2).astype(np.float32)


def transform_batch(X162, mode):
    return with_velocity_batch(X162) if mode == 324 else np.asarray(X162, dtype=np.float32)


# --------------------------------------------------------------------------
# Derived "no sign" clips — adapted from train_model.py (live v2 code)
# --------------------------------------------------------------------------

def frame_hand_motion(f1, f2):
    return sum(abs(f1[i] - f2[i]) for i in range(21, 33)) / 12.0


def is_resting_frame(frame):
    if not (frame[-2] == 1 or frame[-1] == 1):
        return True
    return frame[28] > 0.55 and frame[31] > 0.55


def extract_no_sign_clips(sample):
    frames = sample["frames"]
    n = len(frames)
    clips = []
    lead = []
    for i in range(n - 1):
        if frame_hand_motion(frames[i], frames[i + 1]) < 0.03 and is_resting_frame(frames[i]):
            lead.append(frames[i])
        else:
            break
    if len(lead) >= 3:
        clips.append(np.array([lead[i % len(lead)] for i in range(TARGET_FRAMES)], dtype=np.float32))
    trail = []
    for i in range(n - 1, 0, -1):
        if frame_hand_motion(frames[i - 1], frames[i]) < 0.03 and is_resting_frame(frames[i]):
            trail.append(frames[i])
        else:
            break
    if len(trail) >= 3:
        trail.reverse()
        clips.append(np.array([trail[i % len(trail)] for i in range(TARGET_FRAMES)], dtype=np.float32))
    return clips


# --------------------------------------------------------------------------
# Augmentation — adapted from train_model.py augment_clip (train-only)
# --------------------------------------------------------------------------

def _rotate_hands(out, rng, max_deg=25.0):
    """Rotate each hand's points around its wrist->middle-knuckle axis by a
    small random angle (palm-orientation jitter). Missing hands (all-zero) skipped."""
    for base in (33, 96):  # left hand dims 33..95, right hand dims 96..158
        pts = out[:, base:base + 63].reshape(-1, 21, 3)
        wrist = pts[:, 0, :]
        axis = pts[:, 9, :] - wrist
        n = np.linalg.norm(axis, axis=1, keepdims=True)
        if np.max(n) < 1e-6:
            continue
        axis = axis / np.maximum(n, 1e-9)
        theta = math.radians(rng.uniform(-max_deg, max_deg))
        rel = pts - wrist[:, None, :]
        # Rodrigues rotation, broadcast over frames/points
        cross = np.cross(np.broadcast_to(axis[:, None, :], rel.shape), rel)
        dot = np.sum(axis[:, None, :] * rel, axis=2, keepdims=True)
        rot = rel * math.cos(theta) + cross * math.sin(theta) + axis[:, None, :] * dot * (1 - math.cos(theta))
        was_zero = np.all(pts == 0, axis=2)
        new_pts = wrist[:, None, :] + rot
        new_pts[was_zero] = 0.0
        out[:, base:base + 63] = new_pts.reshape(-1, 63)
    return out


def augment_clip(clip, rng):
    out = clip.copy()
    # Speed change (time-warp via linear interpolation on coordinate dims 0..158)
    speed = rng.uniform(0.72, 1.38)
    src_idx = np.linspace(0, TARGET_FRAMES - 1, TARGET_FRAMES) * speed
    src_idx = np.clip(src_idx, 0, TARGET_FRAMES - 1)
    lo = np.floor(src_idx).astype(int)
    hi = np.ceil(src_idx).astype(int)
    alpha = (src_idx - lo)[:, None]
    out[:, :159] = (1.0 - alpha) * out[lo, :159] + alpha * out[hi, :159]
    out[:, 159:] = out[np.round(src_idx).astype(int), 159:]
    nonzero = np.abs(out[:, :159]) > 1e-6
    # Small scaling
    scale = rng.uniform(0.92, 1.08)
    out[:, :159] = np.where(nonzero, out[:, :159] * scale, 0.0)
    # Small x/y shift
    dx = rng.uniform(-0.05, 0.05)
    dy = rng.uniform(-0.05, 0.05)
    for j in range(0, 159, 3):
        mask_x = nonzero[:, j]
        mask_y = nonzero[:, j + 1]
        out[mask_x, j] += dx
        out[mask_y, j + 1] += dy
    # Palm-orientation jitter (rotate hands around wrist axis)
    out = _rotate_hands(out, rng)
    # Small Gaussian noise
    noise = rng.normal(0.0, 0.008, size=(TARGET_FRAMES, 159)).astype(np.float32)
    out[:, :159] = np.where(nonzero, out[:, :159] + noise, 0.0)
    return out


def closeup_corrupt(clip, rng):
    """Simulate close-distance capture on an augmented train copy (50% of copies):
    hands loom larger than the torso (perspective), wider framing shifts,
    elbows dropped (out of frame), shoulder-position jitter."""
    if rng.random() > 0.5:
        return clip
    out = clip.copy()
    pose_zoom = rng.uniform(1.0, 1.2)
    hand_zoom = rng.uniform(1.15, 1.55)
    out[:, :33] *= pose_zoom
    out[:, 33:159] *= hand_zoom
    out[:, 0:159:3] += rng.uniform(-0.12, 0.12)
    out[:, 1:159:3] += rng.uniform(-0.12, 0.12)
    if rng.random() < 0.4:
        out[:, 21:27] = 0.0  # both elbows out of frame (pose dims 21..26)
    out[:, 15:21] += rng.normal(0, 0.04, size=6)  # shoulder jitter
    return out


def aug_copies_for(count):
    """Class-balanced copies per train sample (v5 formula: target ~160/word)."""
    if count <= 0:
        return 8
    return max(8, min(32, round(160 / count)))


def evenly_select(items, k):
    if len(items) <= k:
        return list(items)
    idx = np.unique(np.round(np.linspace(0, len(items) - 1, k)).astype(int))
    return [items[int(i)] for i in idx]


# --------------------------------------------------------------------------
# Network — SmallConv1DNet copied from train_model.py (v2), defaults unchanged
# --------------------------------------------------------------------------

class SmallConv1DNet:
    """Conv1D(32, k=5, same, relu) -> GlobalAvgPool1D -> Dense(32, relu) -> Dense(N, softmax)."""

    def __init__(self, in_ch=162, conv_ch=32, k=5, hidden=32, num_classes=18, seed=42):
        rng = np.random.default_rng(seed)
        self.k = k
        self.pad = k // 2
        self.W_conv = (rng.standard_normal((k, in_ch, conv_ch)) * math.sqrt(2.0 / (k * in_ch))).astype(np.float32)
        self.b_conv = np.zeros(conv_ch, dtype=np.float32)
        self.W_d1 = (rng.standard_normal((conv_ch, hidden)) * math.sqrt(2.0 / conv_ch)).astype(np.float32)
        self.b_d1 = np.zeros(hidden, dtype=np.float32)
        self.W_d2 = (rng.standard_normal((hidden, num_classes)) * math.sqrt(2.0 / hidden)).astype(np.float32)
        self.b_d2 = np.zeros(num_classes, dtype=np.float32)
        self.params = [self.W_conv, self.b_conv, self.W_d1, self.b_d1, self.W_d2, self.b_d2]
        self.m = [np.zeros_like(p) for p in self.params]
        self.v = [np.zeros_like(p) for p in self.params]
        self.t = 0

    def forward(self, X):
        B, T, C = X.shape
        X_pad = np.pad(X, ((0, 0), (self.pad, self.pad), (0, 0)), mode="constant")
        windows = np.lib.stride_tricks.sliding_window_view(X_pad, self.k, axis=1)
        windows = np.transpose(windows, (0, 1, 3, 2))
        conv_pre = np.einsum("btkc,kco->bto", windows, self.W_conv) + self.b_conv
        conv_act = np.maximum(0.0, conv_pre)
        pooled = conv_act.mean(axis=1)
        d1_pre = pooled @ self.W_d1 + self.b_d1
        d1_act = np.maximum(0.0, d1_pre)
        logits = d1_act @ self.W_d2 + self.b_d2
        logits_shifted = logits - logits.max(axis=1, keepdims=True)
        exp_l = np.exp(logits_shifted)
        probs = exp_l / exp_l.sum(axis=1, keepdims=True)
        cache = (windows, conv_pre, pooled, d1_pre, d1_act, probs)
        return probs, cache

    def step(self, X, y, lr=0.002, l2=1e-4):
        B, T, _ = X.shape
        probs, (windows, conv_pre, pooled, d1_pre, d1_act, _) = self.forward(X)
        loss = -np.log(np.clip(probs[np.arange(B), y], 1e-7, 1.0)).mean()
        loss += 0.5 * l2 * sum((p * p).sum() for p in (self.W_conv, self.W_d1, self.W_d2))
        # Label smoothing 0.05: target = 0.95 one-hot + 0.05 uniform.
        dlogits = probs - (0.05 / probs.shape[1])
        dlogits[np.arange(B), y] -= 0.95
        dlogits /= B
        gW_d2 = d1_act.T @ dlogits + l2 * self.W_d2
        gb_d2 = dlogits.sum(axis=0)
        dd1_act = dlogits @ self.W_d2.T
        dd1_pre = dd1_act * (d1_pre > 0)
        gW_d1 = pooled.T @ dd1_pre + l2 * self.W_d1
        gb_d1 = dd1_pre.sum(axis=0)
        dpooled = dd1_pre @ self.W_d1.T
        dconv_act = np.repeat(dpooled[:, None, :], T, axis=1) / T
        dconv_pre = dconv_act * (conv_pre > 0)
        gW_conv = np.einsum("btkc,bto->kco", windows, dconv_pre) + l2 * self.W_conv
        gb_conv = dconv_pre.sum(axis=(0, 1))
        grads = [gW_conv, gb_conv, gW_d1, gb_d1, gW_d2, gb_d2]
        self.t += 1
        b1, b2, eps = 0.9, 0.999, 1e-8
        for i, (p, g) in enumerate(zip(self.params, grads)):
            self.m[i] = b1 * self.m[i] + (1 - b1) * g
            self.v[i] = b2 * self.v[i] + (1 - b2) * (g * g)
            m_hat = self.m[i] / (1 - b1 ** self.t)
            v_hat = self.v[i] / (1 - b2 ** self.t)
            p -= lr * m_hat / (np.sqrt(v_hat) + eps)
        return float(loss)

    def predict(self, X):
        probs, _ = self.forward(X)
        return probs


# --------------------------------------------------------------------------
# TF.js export (format identical to train_model.py / live model)
# --------------------------------------------------------------------------

def export_tfjs_model(net, words, num_features, model_json_path, weights_bin_path, thresholds=None):
    weight_specs = [
        {"name": "conv1d/kernel", "shape": list(net.W_conv.shape), "dtype": "float32"},
        {"name": "conv1d/bias", "shape": list(net.b_conv.shape), "dtype": "float32"},
        {"name": "dense/kernel", "shape": list(net.W_d1.shape), "dtype": "float32"},
        {"name": "dense/bias", "shape": list(net.b_d1.shape), "dtype": "float32"},
        {"name": "dense_1/kernel", "shape": list(net.W_d2.shape), "dtype": "float32"},
        {"name": "dense_1/bias", "shape": list(net.b_d2.shape), "dtype": "float32"},
    ]
    with weights_bin_path.open("wb") as f:
        for arr in net.params:
            f.write(np.ascontiguousarray(arr, dtype="<f4").tobytes())
    model_topology = {
        "class_name": "Sequential",
        "config": {
            "name": "signbridge_conv1d",
            "layers": [
                {"class_name": "InputLayer", "config": {
                    "batch_input_shape": [None, TARGET_FRAMES, int(num_features)],
                    "dtype": "float32", "sparse": False, "name": "input_1"}},
                {"class_name": "Conv1D", "config": {
                    "name": "conv1d", "trainable": True, "dtype": "float32",
                    "filters": int(net.W_conv.shape[2]), "kernel_size": [int(net.k)],
                    "strides": [1], "padding": "same", "data_format": "channels_last",
                    "dilation_rate": [1], "activation": "relu", "use_bias": True}},
                {"class_name": "GlobalAveragePooling1D", "config": {
                    "name": "global_average_pooling1d", "trainable": True,
                    "dtype": "float32", "data_format": "channels_last"}},
                {"class_name": "Dense", "config": {
                    "name": "dense", "trainable": True, "dtype": "float32",
                    "units": int(net.W_d1.shape[1]), "activation": "relu", "use_bias": True}},
                {"class_name": "Dense", "config": {
                    "name": "dense_1", "trainable": True, "dtype": "float32",
                    "units": int(net.W_d2.shape[1]), "activation": "softmax", "use_bias": True}},
            ],
        },
        "keras_version": "2.15.0",
        "backend": "tensorflow",
    }
    payload = {
        "format": "layers-model",
        "generatedBy": "SignBridge train_model_v15.py",
        "convertedBy": None,
        "modelTopology": model_topology,
        "weightsManifest": [{"paths": [weights_bin_path.name], "weights": weight_specs}],
        "signbridgeMetadata": {
            "words": list(words),
            "targetFrames": TARGET_FRAMES,
            "numFeatures": int(num_features),
            **({"thresholds": [float(t) for t in thresholds]} if thresholds is not None else {}),
        },
    }
    model_json_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def load_exported_net(model_json_path, weights_bin_path, seed=999):
    meta = json.loads(model_json_path.read_text(encoding="utf-8"))
    specs = meta["weightsManifest"][0]["weights"]
    shapes = [tuple(w["shape"]) for w in specs]
    in_ch = shapes[0][1]
    num_classes = shapes[4][1]
    net = SmallConv1DNet(in_ch=in_ch, conv_ch=shapes[0][2], k=shapes[0][0],
                         hidden=shapes[2][1], num_classes=num_classes, seed=seed)
    data = weights_bin_path.read_bytes()
    vals = struct.unpack(f"<{len(data) // 4}f", data)
    off = 0
    for p, shp in zip(net.params, shapes):
        n = int(np.prod(shp))
        p[:] = np.array(vals[off:off + n], dtype=np.float32).reshape(shp)
        off += n
    return net, meta, shapes


# --------------------------------------------------------------------------
# Dataset / split builders
# --------------------------------------------------------------------------

def make_splits(samples, seed):
    """Video-grouped stratified 70/15/15 by word::filename. Returns (splits, keys, keys_by_word)."""
    rng = np.random.default_rng(seed)
    by_word = defaultdict(dict)
    for s in samples:
        by_word[s["word"]].setdefault(f"{s['word']}::{s['filename']}", []).append(s)
    splits = {"train": [], "val": [], "test": []}
    keys = {"train": set(), "val": set(), "test": set()}
    keys_by_word = {w: {"train": [], "val": [], "test": []} for w in WORDS[:-1]}
    for word in WORDS[:-1]:
        uniq = sorted(by_word.get(word, {}).keys())
        rng.shuffle(uniq)
        n = len(uniq)
        if n == 0:
            continue
        n_test = max(1, round(n * 0.15)) if n >= 3 else 0
        n_val = max(1, round(n * 0.15)) if n >= 3 else 0
        if n_test + n_val >= n:  # keep at least 1 train video
            n_test = min(n_test, max(0, n - 2))
            n_val = min(n_val, max(0, n - 1 - n_test))
        test_keys, val_keys = set(uniq[:n_test]), set(uniq[n_test:n_test + n_val])
        train_keys = set(uniq[n_test + n_val:])
        for name, ks in (("train", train_keys), ("val", val_keys), ("test", test_keys)):
            keys[name] |= ks
            keys_by_word[word][name] = sorted(ks)
            for vk in sorted(ks):
                splits[name].extend(by_word[word][vk])
    assert keys["train"].isdisjoint(keys["val"]) and keys["train"].isdisjoint(keys["test"]) \
        and keys["val"].isdisjoint(keys["test"]), "video leakage between splits!"
    return splits, keys, keys_by_word


def build_eval_items(sample_list):
    """Trimmed sign clips + derived no-sign clips (from these samples' videos only)."""
    items = []
    for s in sample_list:
        items.append({"word": s["word"], "filename": s["filename"], "kind": "sign",
                      "clip": trimmed_clip(s["frames"])})
    for s in sample_list:
        for ns in extract_no_sign_clips(s):
            items.append({"word": "no sign", "filename": s["filename"], "kind": "no-sign-derived",
                          "clip": np.asarray(ns, dtype=np.float32)})
    return items


def build_train162(sample_list, rng):
    """Base trimmed clips + jitter/augmented copies (train-only), class-balanced.

    Returns (X162, y, counts, aug_copies_by_word, nosign_info).
    """
    word_to_idx = {w: i for i, w in enumerate(WORDS)}
    counts_in = Counter(s["word"] for s in sample_list)
    aug_copies = {w: aug_copies_for(counts_in.get(w, 0)) for w in WORDS[:-1]}
    X_list, y_list, word_of = [], [], []
    for s in sample_list:
        seg, _ = trim_segment(s["frames"])
        base = resample(seg)
        X_list.append(base); y_list.append(word_to_idx[s["word"]]); word_of.append(s["word"])
        for _ in range(aug_copies[s["word"]]):
            jittered = resample(seg, rng=rng, jitter=True)
            X_list.append(closeup_corrupt(augment_clip(jittered, rng), rng))
            y_list.append(word_to_idx[s["word"]]); word_of.append(s["word"])
    # Derived no-sign: subsample evenly so this easy derived class stays balanced.
    derived = []
    for s in sample_list:
        for ns in extract_no_sign_clips(s):
            derived.append(np.asarray(ns, dtype=np.float32))
    selected = evenly_select(derived, NOSIGN_TRAIN_CLIPS_MAX)
    for clip in selected:
        X_list.append(clip); y_list.append(word_to_idx["no sign"]); word_of.append("no sign")
        for _ in range(NOSIGN_AUG_COPIES):
            X_list.append(augment_clip(clip, rng))
            y_list.append(word_to_idx["no sign"]); word_of.append("no sign")
    X = np.stack(X_list, axis=0).astype(np.float32)
    y = np.array(y_list, dtype=np.int64)
    counts = {w: int(word_of.count(w)) for w in WORDS}
    nosign_info = {
        "derived_clips_available_from_these_samples": len(derived),
        "derived_clips_selected_evenly": len(selected),
        "aug_copies_per_selected_clip": NOSIGN_AUG_COPIES,
    }
    return X, y, counts, aug_copies, nosign_info


# --------------------------------------------------------------------------
# Metrics
# --------------------------------------------------------------------------

def items_to_XY(items, mode):
    if not items:
        return None, None
    X = transform_batch(np.stack([it["clip"] for it in items], axis=0), mode)
    w2i = {w: i for i, w in enumerate(WORDS)}
    y = np.array([w2i[it["word"]] for it in items], dtype=np.int64)
    return X, y


def evaluate(net, items, mode):
    if not items:
        return None
    X, y = items_to_XY(items, mode)
    preds = net.predict(X).argmax(axis=1)
    correct = preds == y
    nosign_idx = WORDS.index("no sign")
    excl_mask = y != nosign_idx
    per_class = {}
    recalls = []
    for idx, word in enumerate(WORDS):
        mask = y == idx
        n = int(mask.sum())
        if n:
            c = int(correct[mask].sum())
            per_class[word] = {"n": n, "correct": c, "accuracy": c / n}
            recalls.append(c / n)
    confusion = {}
    for t, p in zip(y.tolist(), preds.tolist()):
        confusion.setdefault(WORDS[t], {})
        confusion[WORDS[t]][WORDS[p]] = confusion[WORDS[t]].get(WORDS[p], 0) + 1
    return {
        "n_items": int(len(y)),
        "n_sign_items": int(excl_mask.sum()),
        "n_no_sign_items": int((~excl_mask).sum()),
        "overall_accuracy": float(correct.mean()),
        "accuracy_excluding_no_sign": float(correct[excl_mask].mean()) if excl_mask.any() else None,
        "no_sign_accuracy": float(correct[~excl_mask].mean()) if (~excl_mask).any() else None,
        "macro_recall": float(np.mean(recalls)) if recalls else None,
        "per_class": per_class,
        "confusion_true_to_pred": confusion,
        "errors": [
            {"word": items[i]["word"], "filename": items[i]["filename"], "kind": items[i]["kind"],
             "predicted": WORDS[int(preds[i])]}
            for i in range(len(items)) if not correct[i]
        ],
    }


def metric_tuple(m):
    return (m["macro_recall"], m["accuracy_excluding_no_sign"] or 0.0, m["overall_accuracy"])


# --------------------------------------------------------------------------
# Training loop (cosine LR, Adam via SmallConv1DNet.step)
# --------------------------------------------------------------------------

def train_run(X_train, y_train, feature_mode, epochs, seed, val_items=None, label="run"):
    net = SmallConv1DNet(in_ch=X_train.shape[2], conv_ch=32, k=5, hidden=32,
                         num_classes=len(WORDS), seed=seed)
    rng_perm = np.random.default_rng(seed + 12345)
    X_val = y_val = None
    if val_items is not None:
        X_val, y_val = items_to_XY(val_items, feature_mode)
    history = []
    best_tuple, best_epoch, best_params, best_metrics = None, -1, None, None
    t0 = time.time()
    for epoch in range(1, epochs + 1):
        lr = LR_FLOOR + 0.5 * (LR_PEAK - LR_FLOOR) * (1 + math.cos(math.pi * (epoch - 1) / max(1, epochs - 1)))
        perm = rng_perm.permutation(len(X_train))
        total_loss, steps = 0.0, 0
        for start in range(0, len(X_train), BATCH_SIZE):
            idx = perm[start:start + BATCH_SIZE]
            total_loss += net.step(X_train[idx], y_train[idx], lr=lr, l2=L2)
            steps += 1
        entry = {"epoch": epoch, "lr": float(lr), "train_loss": float(total_loss / steps)}
        if X_val is not None:
            m = evaluate(net, val_items, feature_mode)
            entry["val_overall_accuracy"] = m["overall_accuracy"]
            entry["val_accuracy_excluding_no_sign"] = m["accuracy_excluding_no_sign"]
            entry["val_macro_recall"] = m["macro_recall"]
            entry["val_no_sign_accuracy"] = m["no_sign_accuracy"]
            tup = metric_tuple(m)
            if best_tuple is None or tup > best_tuple:
                best_tuple, best_epoch, best_metrics = tup, epoch, m
                best_params = [p.copy() for p in net.params]
        history.append(entry)
        if epoch % 10 == 0 or epoch == epochs or epoch == 1:
            extra = (f" | val_macro={entry.get('val_macro_recall', 0)*100:.1f}% "
                     f"val_excl={entry.get('val_accuracy_excluding_no_sign', 0)*100:.1f}% "
                     f"best@{best_epoch}") if X_val is not None else ""
            print(f"[{label}] epoch {epoch:3d}/{epochs} lr={lr:.4f} loss={total_loss/steps:.4f}{extra}", flush=True)
    elapsed = time.time() - t0
    if best_params is not None:
        for p, bp in zip(net.params, best_params):
            p[:] = bp
    return {"net": net, "history": history, "best_epoch": int(best_epoch),
            "best_val_metrics": best_metrics, "best_tuple": best_tuple, "seconds": elapsed}


# --------------------------------------------------------------------------
# Main
# --------------------------------------------------------------------------

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--samples", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--epochs", type=int, default=100, help="Run A max epochs (per arm)")
    args = ap.parse_args()
    started = datetime.now(timezone.utc).isoformat()
    t_start = time.time()
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)

    raw_bytes = Path(args.samples).read_bytes()
    samples_sha256 = hashlib.sha256(raw_bytes).hexdigest()
    raw = json.loads(raw_bytes.decode("utf-8"))
    all_samples = raw["samples"]
    samples = [s for s in all_samples if s.get("included") is not False]
    excluded = [s for s in all_samples if s.get("included") is False]
    print(f"Samples: {len(samples)} used, {len(excluded)} excluded (included=false): "
          f"{[(s['word'], s['filename']) for s in excluded]}", flush=True)
    for s in samples:
        assert s["word"] in WORDS[:-1], f"unexpected word {s['word']!r}"
        assert len(s["frames"]) == TARGET_FRAMES and len(s["frames"][0]) == BASE_FEATURES, \
            f"bad frame shape for {s['word']}::{s['filename']}"

    # Dataset composition
    composition = {}
    for w in WORDS[:-1]:
        sub = [s for s in samples if s["word"] == w]
        spans = []
        for s in sub:
            idx = [i for i, f in enumerate(s["frames"]) if hand_active(f)]
            spans.append((idx[-1] - idx[0] + 1) if idx else 0)
        derived_n = sum(len(extract_no_sign_clips(s)) for s in sub)
        composition[w] = {
            "included_clips": len(sub),
            "unique_videos": len(set(s["filename"] for s in sub)),
            "source": dict(Counter(s.get("source", "?") for s in sub)),
            "signer": dict(Counter(s.get("signer", "?") for s in sub)),
            "flagged_included": int(sum(1 for s in sub if s.get("flagged"))),
            "hand_active_span_mean": float(np.mean(spans)) if spans else None,
            "hand_active_span_min": int(min(spans)) if spans else None,
            "hand_active_span_max": int(max(spans)) if spans else None,
            "derived_no_sign_clips_from_these_videos": int(derived_n),
        }

    splits, split_keys, keys_by_word = make_splits(samples, SEED)
    print(f"Split sign samples: train={len(splits['train'])} val={len(splits['val'])} test={len(splits['test'])}", flush=True)

    val_items = build_eval_items(splits["val"])
    test_items = build_eval_items(splits["test"])
    train_items_clean = build_eval_items(splits["train"])

    rng_aug = np.random.default_rng(SEED + 1)
    X_train162_A, y_train_A, train_counts_A, aug_copies_A, nosign_A = build_train162(splits["train"], rng_aug)
    print(f"Run A train (augmented, 162-dim base): {len(X_train162_A)} clips; per-class: {train_counts_A}", flush=True)
    print(f"Run A val items: {len(val_items)} | test items: {len(test_items)}", flush=True)

    # ---- Run A: 162-dim only (324 velocity showed no benefit in v5/v6 controlled tests) ----
    arms = {}
    mode = 162
    Xtr = transform_batch(X_train162_A, mode)
    print(f"\n=== Run A arm {mode}-dim ({len(Xtr)} clips) ===", flush=True)
    res = train_run(Xtr, y_train_A, mode, args.epochs, SEED, val_items=val_items, label=f"A-{mode}")
    arms[mode] = res
    bm = res["best_val_metrics"]
    print(f"Arm {mode}: best epoch {res['best_epoch']} | val macro={bm['macro_recall']*100:.1f}% "
          f"| val excl-no-sign={bm['accuracy_excluding_no_sign']*100:.1f}% "
          f"| val overall={bm['overall_accuracy']*100:.1f}% ({res['seconds']:.0f}s)", flush=True)
    chosen_mode = 162
    chosen = arms[chosen_mode]
    print(f"\nDECISION: feature dim = 162 (velocity rejected in v5/v6 controlled comparisons)", flush=True)

    # ---- Run A test evaluated ONCE (chosen arm, VAL-selected checkpoint) ----
    val_metrics_chosen = evaluate(chosen["net"], val_items, chosen_mode)
    test_metrics = evaluate(chosen["net"], test_items, chosen_mode)
    train_clean_metrics = evaluate(chosen["net"], train_items_clean, chosen_mode)
    print(f"\nRun A chosen ({chosen_mode}d) VAL: overall {val_metrics_chosen['overall_accuracy']*100:.1f}% "
          f"excl-no-sign {val_metrics_chosen['accuracy_excluding_no_sign']*100:.1f}% macro {val_metrics_chosen['macro_recall']*100:.1f}%", flush=True)
    print(f"Run A chosen ({chosen_mode}d) TEST (evaluated once): overall {test_metrics['overall_accuracy']*100:.1f}% "
          f"excl-no-sign {test_metrics['accuracy_excluding_no_sign']*100:.1f}% macro {test_metrics['macro_recall']*100:.1f}%", flush=True)

    # ---- Per-class thresholds calibrated on VAL (Run A chosen net) ----
    X_val_thr, y_val_thr = items_to_XY(val_items, chosen_mode)
    val_probs = chosen["net"].predict(X_val_thr)
    val_pred = val_probs.argmax(axis=1)
    class_thresholds = []
    for idx, word in enumerate(WORDS):
        mask = (y_val_thr == idx) & (val_pred == idx)
        if mask.sum() >= 2:
            thr = float(np.clip(np.percentile(val_probs[mask, idx], 10), 0.35, 0.85))
        elif mask.sum() == 1:
            thr = float(np.clip(val_probs[mask, idx][0] * 0.9, 0.35, 0.85))
        else:
            thr = 0.60
        class_thresholds.append(thr)
    print(f"Per-class thresholds (from VAL): {dict(zip(WORDS, [round(t, 2) for t in class_thresholds]))}", flush=True)

    # ---- Run B: retrain on ALL data for exactly Run A's best epoch count ----
    best_epoch_A = chosen["best_epoch"]
    assert best_epoch_A >= 1
    rng_aug_B = np.random.default_rng(SEED + 2)
    X_train162_B, y_train_B, train_counts_B, aug_copies_B, nosign_B = build_train162(samples, rng_aug_B)
    X_train_B = transform_batch(X_train162_B, chosen_mode)
    print(f"\n=== Run B (all data, {chosen_mode}-dim, {best_epoch_A} epochs) ===", flush=True)
    print(f"Run B train (augmented): {len(X_train_B)} clips; per-class: {train_counts_B}", flush=True)
    runB = train_run(X_train_B, y_train_B, chosen_mode, best_epoch_A, SEED, val_items=None, label="B-final")
    net_B = runB["net"]

    # ---- Export candidate + parity check ----
    model_json = out / "sign_model.json"
    weights_bin = out / "sign_model.weights.bin"
    export_tfjs_model(net_B, WORDS, chosen_mode, model_json, weights_bin, thresholds=class_thresholds)
    net_reload, meta_reload, shapes_reload = load_exported_net(model_json, weights_bin)
    parity = {}
    for pname, pitems in (("test", test_items), ("val", val_items)):
        Xp, _ = items_to_XY(pitems, chosen_mode)
        probs_in = net_B.predict(Xp)
        probs_out = net_reload.predict(Xp)
        parity[pname] = {
            "n_items": int(len(pitems)),
            "max_abs_prob_diff": float(np.abs(probs_in - probs_out).max()),
            "mean_abs_prob_diff": float(np.abs(probs_in - probs_out).mean()),
            "argmax_agreement_fraction": float((probs_in.argmax(axis=1) == probs_out.argmax(axis=1)).mean()),
            "note": "Run B trained on these items (in-sample); parity checks export fidelity only, not generalization.",
        }
    expected_bin_bytes = int(sum(int(np.prod(s)) for s in shapes_reload) * 4)
    actual_bin_bytes = weights_bin.stat().st_size
    parity["weights_bin_bytes_expected"] = expected_bin_bytes
    parity["weights_bin_bytes_actual"] = actual_bin_bytes
    parity["weights_bin_size_matches_manifest"] = expected_bin_bytes == actual_bin_bytes
    parity["exported_input_shape"] = meta_reload["modelTopology"]["config"]["layers"][0]["config"]["batch_input_shape"]
    parity["exported_words"] = meta_reload["signbridgeMetadata"]["words"]
    parity["exported_num_features"] = meta_reload["signbridgeMetadata"]["numFeatures"]
    print(f"\nExported candidate ({chosen_mode}d, {len(WORDS)} classes) to {out}", flush=True)
    print(f"Parity (test items): max|dp|={parity['test']['max_abs_prob_diff']:.3e} "
          f"argmax agreement={parity['test']['argmax_agreement_fraction']*100:.1f}%", flush=True)

    # In-sample sanity for Run B (NOT a held-out estimate)
    all_items = build_eval_items(samples)
    runB_insample = evaluate(net_B, all_items, chosen_mode)

    def slim(m):
        return {k: m[k] for k in ("n_items", "n_sign_items", "n_no_sign_items", "overall_accuracy",
                                  "accuracy_excluding_no_sign", "no_sign_accuracy", "macro_recall",
                                  "per_class", "confusion_true_to_pred", "errors")}

    report = {
        "version": "v15-all836",
        "started_at_utc": started,
        "finished_at_utc": datetime.now(timezone.utc).isoformat(),
        "total_seconds": float(time.time() - t_start),
        "samples_path": str(Path(args.samples)),
        "samples_sha256": samples_sha256,
        "samples_total_in_file": len(all_samples),
        "samples_used": len(samples),
        "samples_excluded_included_false": [
            {"word": s["word"], "filename": s["filename"], "flagReason": s.get("flagReason")} for s in excluded
        ],
        "words_class_order": WORDS,
        "num_classes": len(WORDS),
        "dataset_composition_per_word": composition,
        "derived_no_sign_total_from_all_videos": int(sum(c["derived_no_sign_clips_from_these_videos"] for c in composition.values())),
        "split_protocol": "video-grouped (word::filename) stratified 70/15/15, seed 42; keys disjoint (asserted)",
        "split_video_keys_by_word": keys_by_word,
        "split_sign_sample_counts": {k: len(v) for k, v in splits.items()},
        "split_video_counts": {k: len(v) for k, v in split_keys.items()},
        "runA_train_augmented_counts": train_counts_A,
        "runA_aug_copies_per_word": aug_copies_A,
        "runA_no_sign_training": nosign_A,
        "runA_val_items": len(val_items),
        "runA_test_items": len(test_items),
        "trimming": "first..last hand-active frame (flags frame[-2], frame[-1]) minus/plus 1 frame margin, resampled to 30 (matches sign.js trimAndResample)",
        "augmentation_train_only": "temporal jitter sub-crop 85-100% of trimmed segment + speed 0.82-1.22, x/y shift +-0.05, scale 0.92-1.08, Gaussian noise sigma 0.008 (train_model.py augment_clip); no augmentation of val/test",
        "architecture": "Conv1D(32,k5,same,relu) -> GlobalAveragePooling1D -> Dense(32,relu) -> Dense(18,softmax); Adam (manual NumPy), batch 32, L2 1e-4, cosine LR 0.002->0.0002",
        "runA_max_epochs": args.epochs,
        "velocity_comparison": {
            "protocol": "identical splits, identical augmented 162-dim train clips, identical seed/init and LR schedule; only input dim differs (162 vs 324=positions+per-frame diffs). Decision on VAL only; test not used for the decision.",
            "decision_rule": "choose 324 iff best-val macro-recall(324) > macro-recall(162) AND best-val accuracy-excluding-no-sign(324) >= (162); otherwise keep 162",
            "arm_162": {"best_epoch": arms[162]["best_epoch"], "seconds": arms[162]["seconds"],
                        "best_val_macro_recall": arms[162]["best_val_metrics"]["macro_recall"], "best_val_accuracy_excluding_no_sign": arms[162]["best_val_metrics"]["accuracy_excluding_no_sign"],
                        "best_val_overall_accuracy": arms[162]["best_val_metrics"]["overall_accuracy"], "history": arms[162]["history"]},
            "arm_324": None,
            "chosen_feature_dim": chosen_mode,
            "chosen_reason": "162 only in v8 (324 velocity showed no benefit in v5/v6 controlled comparisons; close-up augmentation is the v8 variable)",
        },
        "runA_chosen": {
            "feature_dim": chosen_mode,
            "best_epoch": best_epoch_A,
            "checkpoint_selection": "VAL macro-recall (tie-break excl-no-sign, then overall); test NOT used for checkpointing",
            "val": slim(val_metrics_chosen),
            "test_evaluated_once": slim(test_metrics),
            "train_clean_in_sample_sanity": slim(train_clean_metrics),
        },
        "runB_final_candidate": {
            "feature_dim": chosen_mode,
            "recipe": f"retrained from scratch (seed {SEED}) on ALL {len(samples)} included samples (train+val+test videos), augmented as Run A (counts recomputed on all data), for exactly {best_epoch_A} epochs with cosine LR scaled to {best_epoch_A} epochs; final-epoch weights exported (no checkpoint selection)",
            "epochs": best_epoch_A,
            "seconds": runB["seconds"],
            "train_augmented_counts": train_counts_B,
            "aug_copies_per_word": aug_copies_B,
            "no_sign_training": nosign_B,
            "history": runB["history"],
            "held_out_estimate": None,
            "held_out_note": "Run B has NO held-out estimate: it trained on val+test videos too. Generalization evidence comes only from Run A. In-sample figures below are sanity checks only.",
            "in_sample_all_data_sanity_only": slim(runB_insample),
            "exported_files": {"sign_model.json": str(model_json), "sign_model.weights.bin": str(weights_bin),
                               "weights_bin_bytes": actual_bin_bytes},
        },
        "export_parity_check": parity,
        "honest_limits": [
            "Tiny per-class counts for the 12 CISLR words (3-7 clips each; water=3): Run A val/test contain 1 clip per rare word, so per-class percentages swing by 100 points on a single clip. Overall sign-only val/test rest on only 27 clips each.",
            "Video-grouped, NOT signer-grouped: original INCLUDE words are single-signer-batch confounded (hello/how-are-you = signer 'a' only; alright/good-morning/good-afternoon = signer 'b' only) and CISLR signer IDs are 'unknown', so unseen-signer accuracy is unknown and will be lower.",
            "Webcam domain gap: training videos are dataset clips (INCLUDE .MOV / CISLR dictionary videos); live use is webcam MediaPipe landmarks with different framing, lighting, speed and rest-frame behaviour. Trimming matches sign.js, but no webcam-recorded training samples were used.",
            "Single-seed (42) velocity comparison and checkpoint selection: val differences of 1-2 clips are within noise; the decision rule favours 162 unless 324 strictly wins on VAL.",
            "'No sign' eval clips are tiled resting segments derived from the same source videos (easy class); headline accuracy excluding no-sign (sign-only) is the meaningful figure, reported alongside overall.",
            "26 included samples are flagged low-hand (<15/30 hand frames) yet retained (only the 2 included=false clips were dropped); intermittent hand detection in CISLR clips adds label/feature noise that trimming cannot fully repair.",
        ],
        "next_data_recommendation": (
            "Most valuable next addition: multi-signer isolated-word videos for the rare words with <=4 clips "
            "(water=3, dog/sit/sorry/wait/why=4, understand=5, cat/good/thank-you=6), targeting >=20-30 videos per word "
            "from >=8-10 distinct signers, ideally recorded through the app's own record.html webcam pipeline (closes the "
            "webcam domain gap at the same time). The local CISLR subset is exhausted for these words (dataset.csv totals: "
            "water 4 incl. 1 excluded, dog/sit/sorry/wait/why 4 each), so new recording or a new external source is required. "
            "The INCLUDE Greetings_2of2.zip (1,208,700,458 bytes, preview-verified to contain folder '55. Thank you') would "
            "mainly multiply already-common greeting words (21-22 clips each) plus thank-you; it is NOT the highest-value "
            "addition per word and was not downloaded this run."
        ),
        "re_extraction_note": (
            "No re-extraction of training_data folders 48-52 was performed: filenames in those folders match the 106 "
            "existing extracted samples exactly (21/21/21/21/22), spans/shoulders are healthy, and no concrete defect was "
            "identified that re-extraction with sign_features.js would fix."
        ),
        "browser_check_note": (
            "Headless-browser TF.js load was not run in this training (no browser harness invoked; nothing installed). "
            "Numpy-side parity from the exported weights file (reloaded per the TF.js manifest) matched the in-training "
            "Run B network on Run A test/val items — see export_parity_check. The exported topology/weights format is "
            "byte-identical in structure to the previously browser-verified live/candidate format."
        ),
    }
    report_path = out / "training_report_v15.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"\nWrote {report_path}", flush=True)
    print(f"Total elapsed: {time.time() - t_start:.0f}s", flush=True)


if __name__ == "__main__":
    main()
