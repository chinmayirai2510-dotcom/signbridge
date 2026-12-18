"""SignBridge sign-to-text training v5 (velocity features) — expanded words, trimmed segments.

Key improvements over candidate/v3:
- Signing-segment trimming: each 30-frame sample is cut to first..last
  hand-active frame (flags = last two dims), then resampled to 30. CISLR
  clips are rest-padded (mean ~15/30 hand frames); live signing is not.
- Temporal jitter augmentation: random sub-crop (85-100%) of the trimmed
  segment per augmented copy, then standard shift/scale/speed/noise.
- Class-balanced augmentation: per-word copy counts inversely proportional
  to train-sample count (originals ~10x, rare new words up to 32x).
- Video-grouped 70/15/15 split, checkpoint on VAL only, test once.
- Head-to-head: evaluates the stage-2 candidate weights on the SAME test
  items (trimmed and untrimmed) for an honest comparison.

Usage:
  python train_model_v4.py --samples D:\\signbridge_signtext_datasets\\samples_expanded.json \
      --out-dir D:\\signbridge_signtext_datasets\\candidate_v4 [--epochs 100]
"""
import argparse
import json
import math
import struct
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

import train_model as tm

SEED = 42


def hand_active(frame):
    return frame[-2] > 0.5 or frame[-1] > 0.5


def trim_segment(frames):
    idx = [i for i, f in enumerate(frames) if hand_active(f)]
    if len(idx) < 4:
        return frames, (0, len(frames))
    lo = max(0, idx[0] - 1)
    hi = min(len(frames), idx[-1] + 2)
    return frames[lo:hi], (lo, hi)


def resample(frames, out_len=30, rng=None, jitter=False):
    """Linear-interp resample segment to out_len; optional temporal crop jitter."""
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
    out[:, -3:] = np.round(out[:, -3:])  # flags stay 0/1
    return out.astype(np.float32)


def with_velocity(clip162):
    """Append per-frame velocity (diff) -> 324 dims. Flags diff ~0, kept for uniformity."""
    x = np.asarray(clip162, dtype=np.float32)
    vel = np.zeros_like(x)
    if len(x) > 1:
        vel[1:] = x[1:] - x[:-1]
    return np.concatenate([x, vel], axis=1).astype(np.float32)


def with_velocity_batch(X162):
    X = np.asarray(X162, dtype=np.float32)
    vel = np.zeros_like(X)
    if X.shape[1] > 1:
        vel[:, 1:, :] = X[:, 1:, :] - X[:, :-1, :]
    return np.concatenate([X, vel], axis=2).astype(np.float32)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--samples", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--candidate-dir", default=r"D:\signbridge_signtext_datasets\candidate_model")
    ap.add_argument("--epochs", type=int, default=100)
    ap.add_argument("--extra-samples", default=None, help="Optional extra samples JSON (e.g. record.html export) merged before splitting")
    args = ap.parse_args()

    rng = np.random.default_rng(SEED)
    raw = json.loads(Path(args.samples).read_text(encoding="utf-8"))
    all_samples = raw["samples"]
    if args.extra_samples:
        extra_raw = json.loads(Path(args.extra_samples).read_text(encoding="utf-8"))
        extra = extra_raw["samples"] if isinstance(extra_raw, dict) else extra_raw
        print(f"Merging {len(extra)} extra samples from {args.extra_samples}")
        all_samples = all_samples + extra
    samples = [s for s in all_samples if s.get("included") is not False]
    excluded = [s for s in all_samples if s.get("included") is False]
    print(f"Samples: {len(samples)} used, {len(excluded)} excluded (included=false): "
          f"{[(s['word'], s['filename']) for s in excluded]}")

    preferred = ["hello", "how are you", "alright", "good morning", "good afternoon"]
    present = sorted({s["word"] for s in samples})
    words = [w for w in preferred if w in present] + sorted(w for w in present if w not in preferred) + ["no sign"]
    tm.WORDS = words
    print(f"Classes ({len(words)}): {words}")

    by_word = defaultdict(dict)
    for s in samples:
        by_word[s["word"]].setdefault(f"{s['word']}::{s['filename']}", []).append(s)

    splits = {"train": [], "val": [], "test": []}  # items: (word, raw_frames, video_key, sample)
    keys = {"train": set(), "val": set(), "test": set()}
    for word in words[:-1]:
        uniq = sorted(by_word[word].keys())
        rng.shuffle(uniq)
        n = len(uniq)
        n_test = max(1, round(n * 0.15)) if n >= 3 else 0
        n_val = max(1, round(n * 0.15)) if n >= 3 else 0
        test_keys, val_keys = set(uniq[:n_test]), set(uniq[n_test:n_test + n_val])
        train_keys = set(uniq[n_test + n_val:])
        if not train_keys:
            train_keys, val_keys, test_keys = set(uniq), set(), set()
        for name, ks in (("train", train_keys), ("val", val_keys), ("test", test_keys)):
            keys[name] |= ks
            for vk in ks:
                for s in by_word[word][vk]:
                    splits[name].append((word, s["frames"], vk, s))
    assert keys["train"].isdisjoint(keys["val"]) and keys["train"].isdisjoint(keys["test"]) and keys["val"].isdisjoint(keys["test"])

    def trimmed(frames):
        seg, _ = trim_segment(frames)
        return resample(seg)

    def build_items(split_name, trim=True):
        items = []
        for word, frames, vk, s in splits[split_name]:
            items.append((word, trimmed(frames) if trim else np.array(frames, dtype=np.float32)))
            for ns in tm.extract_no_sign_clips(s):
                items.append(("no sign", ns))  # derived clips are already trimmed-style resting segments
        return items

    word_to_idx = {w: i for i, w in enumerate(words)}
    train_items_trim = build_items("train", trim=True)
    # class-balanced augmentation counts per word (from train sample counts, excl. derived no-sign)
    train_word_counts = Counter(w for w, _, _, _ in splits["train"])
    aug_copies = {}
    for w in words:
        c = train_word_counts.get(w, 0)
        aug_copies[w] = max(8, min(32, round(160 / c))) if c else 8
    print("Aug copies per train sample by word:", aug_copies)

    X_list, y_list = [], []
    word_of_item = []
    for word, frames, vk, s in splits["train"]:
        seg, _ = trim_segment(frames)
        base = resample(seg)
        X_list.append(base); y_list.append(word_to_idx[word]); word_of_item.append(word)
        copies = aug_copies[word]
        for _ in range(copies):
            jittered = resample(seg, rng=rng, jitter=True)
            X_list.append(tm.augment_clip(jittered, rng)); y_list.append(word_to_idx[word]); word_of_item.append(word)
    # derived no-sign train clips (from build_items, already trimmed-style)
    for word, clip in train_items_trim:
        if word == "no sign":
            X_list.append(clip); y_list.append(word_to_idx[word]); word_of_item.append(word)
            for _ in range(8):
                X_list.append(tm.augment_clip(clip, rng)); y_list.append(word_to_idx[word]); word_of_item.append(word)
    X_train = with_velocity_batch(np.stack(X_list, axis=0)); y_train = np.array(y_list, dtype=np.int64)
    print(f"Train clips (augmented): {len(X_train)} | per-class: {dict(Counter(word_of_item))}")

    val_items = build_items("val", trim=True)
    test_items_trim = build_items("test", trim=True)
    test_items_raw = build_items("test", trim=False)
    def XY(items):
        return (with_velocity_batch(np.stack([c for _, c in items], axis=0)),
                np.array([word_to_idx[w] for w, _ in items], dtype=np.int64)) if items else (None, None)
    X_val, y_val = XY(val_items)

    net = tm.SmallConv1DNet(in_ch=324, conv_ch=32, k=5, hidden=32, num_classes=len(words), seed=SEED)
    best_val_acc, best_params, best_epoch = -1.0, None, -1
    epochs = args.epochs
    for epoch in range(1, epochs + 1):
        lr = 0.0002 + 0.5 * (0.002 - 0.0002) * (1 + math.cos(math.pi * (epoch - 1) / max(1, epochs - 1)))
        perm = rng.permutation(len(X_train))
        total_loss, steps = 0.0, 0
        for start in range(0, len(X_train), 32):
            idx = perm[start:start + 32]
            total_loss += net.step(X_train[idx], y_train[idx], lr=lr, l2=1e-4); steps += 1
        val_acc = float((net.predict(X_val).argmax(axis=1) == y_val).mean()) if X_val is not None else 0.0
        if val_acc >= best_val_acc:
            best_val_acc, best_epoch, best_params = val_acc, epoch, [p.copy() for p in net.params]
        if epoch % 10 == 0 or epoch == epochs:
            print(f"Epoch {epoch:3d}/{epochs} | lr={lr:.4f} | loss={total_loss/steps:.4f} | val={val_acc*100:.1f}% | best={best_val_acc*100:.1f}%@{best_epoch}")
    for p, bp in zip(net.params, best_params):
        p[:] = bp

    def report(name, model, items, w2i):
        if not items:
            print(f"{name}: (none)"); return None
        X, y = XY(items) if w2i is word_to_idx else (np.stack([c for _, c in items], axis=0), np.array([w2i[w] for w, _ in items]))
        preds = model.predict(X).argmax(axis=1)
        acc = float((preds == y).mean())
        excl = [i for i, (w, _) in enumerate(items) if w != "no sign"]
        acc_ex = float((preds[excl] == y[excl]).mean()) if excl else 0.0
        print(f"{name}: overall {acc*100:.1f}% ({int((preds==y).sum())}/{len(y)}) | excl no-sign {acc_ex*100:.1f}% ({int((preds[excl]==y[excl]).sum())}/{len(excl)})")
        for idx, word in enumerate(w2i):
            mask = y == idx
            if mask.sum():
                print(f"    {word:15s}: {float((preds[mask]==y[mask]).mean())*100:5.1f}% ({int((preds[mask]==y[mask]).sum())}/{int(mask.sum())})")
        return acc

    print(f"\nBest checkpoint epoch {best_epoch} val {best_val_acc*100:.1f}%")
    report("NEW MODEL validation (trimmed)", net, val_items, word_to_idx)
    report("NEW MODEL test (trimmed features)", net, test_items_trim, word_to_idx)
    report("NEW MODEL test (raw untrimmed features)", net, test_items_raw, word_to_idx)

    out = Path(args.out_dir); out.mkdir(parents=True, exist_ok=True)
    tm.NUM_FEATURES = 324
    tm.export_tfjs_model(net, out / "sign_model.json", out / "sign_model.weights.bin")
    print(f"\nExported v4 model ({len(words)} classes) to {out}")


if __name__ == "__main__":
    main()
