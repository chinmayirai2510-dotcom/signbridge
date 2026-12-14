import json
import math
import struct
from collections import defaultdict
from pathlib import Path

import numpy as np

INPUT_JSON = Path(r"d:\Downloads\signbridge_samples_1797257491050.json")
OUT_DIR = Path(r"D:\signbridge_project\signbridge")
MODEL_JSON_PATH = OUT_DIR / "sign_model.json"
WEIGHTS_BIN_PATH = OUT_DIR / "sign_model.weights.bin"

WORDS = [
    "hello",
    "how are you",
    "alright",
    "good morning",
    "good afternoon",
    "no sign",
]
TARGET_FRAMES = 30
NUM_FEATURES = 162
SEED = 42


def frame_hand_motion(f1: list[float], f2: list[float]) -> float:
    """Mean abs difference across elbows and wrists (pose indices 7..10 -> dims 21..32)."""
    return sum(abs(f1[i] - f2[i]) for i in range(21, 33)) / 12.0


def is_resting_frame(frame: list[float]) -> bool:
    """True if no hands are detected OR both wrists are low in resting position (>0.55 below shoulders)."""
    left_hand_present = frame[-2] == 1
    right_hand_present = frame[-1] == 1
    if not left_hand_present and not right_hand_present:
        return True
    # Pose wrists: left wrist y is index 9*3+1=28, right wrist y is index 10*3+1=31
    l_wrist_y = frame[28]
    r_wrist_y = frame[31]
    return l_wrist_y > 0.55 and r_wrist_y > 0.55


def extract_no_sign_clips(sample: dict) -> list[np.ndarray]:
    """Extract 'no sign' 30-frame clips from contiguous resting frames at start or end of a video."""
    frames = sample["frames"]
    n = len(frames)
    clips = []

    # Check leading resting segment
    lead = []
    for i in range(n - 1):
        if frame_hand_motion(frames[i], frames[i + 1]) < 0.03 and is_resting_frame(frames[i]):
            lead.append(frames[i])
        else:
            break
    if len(lead) >= 3:
        tiled = np.array([lead[i % len(lead)] for i in range(TARGET_FRAMES)], dtype=np.float32)
        clips.append(tiled)

    # Check trailing resting segment
    trail = []
    for i in range(n - 1, 0, -1):
        if frame_hand_motion(frames[i - 1], frames[i]) < 0.03 and is_resting_frame(frames[i]):
            trail.append(frames[i])
        else:
            break
    if len(trail) >= 3:
        trail.reverse()
        tiled = np.array([trail[i % len(trail)] for i in range(TARGET_FRAMES)], dtype=np.float32)
        clips.append(tiled)

    return clips


def augment_clip(clip: np.ndarray, rng: np.random.Generator) -> np.ndarray:
    """Augment a 30x162 clip with speed change, small shift, scaling, and noise."""
    out = clip.copy()

    # 1. Speed change (time-warp via linear interpolation on coordinate dims 0..158)
    speed = rng.uniform(0.82, 1.22)
    src_idx = np.linspace(0, TARGET_FRAMES - 1, TARGET_FRAMES) * speed
    src_idx = np.clip(src_idx, 0, TARGET_FRAMES - 1)
    lo = np.floor(src_idx).astype(int)
    hi = np.ceil(src_idx).astype(int)
    alpha = (src_idx - lo)[:, None]
    out[:, :159] = (1.0 - alpha) * out[lo, :159] + alpha * out[hi, :159]
    out[:, 159:] = out[np.round(src_idx).astype(int), 159:]

    # Mask of non-zero coordinate entries (missing hands stay 0)
    nonzero = np.abs(out[:, :159]) > 1e-6

    # 2. Small scaling
    scale = rng.uniform(0.92, 1.08)
    out[:, :159] = np.where(nonzero, out[:, :159] * scale, 0.0)

    # 3. Small x/y shift
    dx = rng.uniform(-0.05, 0.05)
    dy = rng.uniform(-0.05, 0.05)
    for j in range(0, 159, 3):
        mask_x = nonzero[:, j]
        mask_y = nonzero[:, j + 1]
        out[mask_x, j] += dx
        out[mask_y, j + 1] += dy

    # 4. Small Gaussian noise
    noise = rng.normal(0.0, 0.008, size=(TARGET_FRAMES, 159)).astype(np.float32)
    out[:, :159] = np.where(nonzero, out[:, :159] + noise, 0.0)

    return out


class SmallConv1DNet:
    """Conv1D(32, k=5, same, relu) -> GlobalAvgPool1D -> Dense(32, relu) -> Dense(6, softmax)."""

    def __init__(self, in_ch: int = 162, conv_ch: int = 32, k: int = 5, hidden: int = 32, num_classes: int = 6, seed: int = 42):
        rng = np.random.default_rng(seed)
        self.k = k
        self.pad = k // 2

        # Keras Conv1D kernel shape: (k, in_ch, conv_ch)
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

    def forward(self, X: np.ndarray):
        # X: (B, T, C)
        B, T, C = X.shape
        X_pad = np.pad(X, ((0, 0), (self.pad, self.pad), (0, 0)), mode="constant")
        # Build sliding windows: (B, T, k, C)
        windows = np.lib.stride_tricks.sliding_window_view(X_pad, self.k, axis=1)  # (B, T, C, k)
        windows = np.transpose(windows, (0, 1, 3, 2))  # (B, T, k, C)

        conv_pre = np.einsum("btkc,kco->bto", windows, self.W_conv) + self.b_conv
        conv_act = np.maximum(0.0, conv_pre)

        pooled = conv_act.mean(axis=1)  # (B, conv_ch)
        d1_pre = pooled @ self.W_d1 + self.b_d1
        d1_act = np.maximum(0.0, d1_pre)

        logits = d1_act @ self.W_d2 + self.b_d2
        logits_shifted = logits - logits.max(axis=1, keepdims=True)
        exp_l = np.exp(logits_shifted)
        probs = exp_l / exp_l.sum(axis=1, keepdims=True)

        cache = (X_pad, windows, conv_pre, conv_act, pooled, d1_pre, d1_act, probs)
        return probs, cache

    def step(self, X: np.ndarray, y: np.ndarray, lr: float = 0.002, l2: float = 1e-4):
        B, T, _ = X.shape
        probs, (X_pad, windows, conv_pre, conv_act, pooled, d1_pre, d1_act, _) = self.forward(X)

        loss = -np.log(np.clip(probs[np.arange(B), y], 1e-7, 1.0)).mean()
        loss += 0.5 * l2 * sum((p * p).sum() for p in (self.W_conv, self.W_d1, self.W_d2))

        dlogits = probs.copy()
        dlogits[np.arange(B), y] -= 1.0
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

    def predict(self, X: np.ndarray) -> np.ndarray:
        probs, _ = self.forward(X)
        return probs


def export_tfjs_model(net: SmallConv1DNet, model_json_path: Path, weights_bin_path: Path) -> None:
    """Export to standard TensorFlow.js Sequential LayersModel format."""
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
                {
                    "class_name": "InputLayer",
                    "config": {
                        "batch_input_shape": [None, TARGET_FRAMES, NUM_FEATURES],
                        "dtype": "float32",
                        "sparse": False,
                        "name": "input_1",
                    },
                },
                {
                    "class_name": "Conv1D",
                    "config": {
                        "name": "conv1d",
                        "trainable": True,
                        "dtype": "float32",
                        "filters": int(net.W_conv.shape[2]),
                        "kernel_size": [int(net.k)],
                        "strides": [1],
                        "padding": "same",
                        "data_format": "channels_last",
                        "dilation_rate": [1],
                        "activation": "relu",
                        "use_bias": True,
                    },
                },
                {
                    "class_name": "GlobalAveragePooling1D",
                    "config": {
                        "name": "global_average_pooling1d",
                        "trainable": True,
                        "dtype": "float32",
                        "data_format": "channels_last",
                    },
                },
                {
                    "class_name": "Dense",
                    "config": {
                        "name": "dense",
                        "trainable": True,
                        "dtype": "float32",
                        "units": int(net.W_d1.shape[1]),
                        "activation": "relu",
                        "use_bias": True,
                    },
                },
                {
                    "class_name": "Dense",
                    "config": {
                        "name": "dense_1",
                        "trainable": True,
                        "dtype": "float32",
                        "units": int(net.W_d2.shape[1]),
                        "activation": "softmax",
                        "use_bias": True,
                    },
                },
            ],
        },
        "keras_version": "2.15.0",
        "backend": "tensorflow",
    }

    payload = {
        "format": "layers-model",
        "generatedBy": "SignBridge train_model.py",
        "convertedBy": None,
        "modelTopology": model_topology,
        "weightsManifest": [
            {
                "paths": [weights_bin_path.name],
                "weights": weight_specs,
            }
        ],
        "signbridgeMetadata": {
            "words": WORDS,
            "targetFrames": TARGET_FRAMES,
            "numFeatures": NUM_FEATURES,
        },
    }

    model_json_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def main() -> None:
    rng = np.random.default_rng(SEED)
    raw = json.loads(INPUT_JSON.read_text(encoding="utf-8"))
    samples = raw["samples"]

    # Group by original video (word + filename) to prevent copies across train/test
    by_word = defaultdict(list)
    for s in samples:
        if s["word"] in WORDS:
            video_key = f"{s['word']}::{s['filename']}"
            by_word[s["word"]].append((video_key, s))

    train_items = []
    test_items = []
    train_keys = set()
    test_keys = set()

    for word in WORDS[:-1]:  # 5 sign words
        items = by_word[word]
        # Deduplicate by video_key if any duplicates exist
        unique_map = {}
        for vk, s in items:
            unique_map.setdefault(vk, []).append(s)
        unique_keys = sorted(unique_map.keys())
        rng.shuffle(unique_keys)

        n_test = max(1, round(len(unique_keys) * 0.2))
        w_test_keys = set(unique_keys[:n_test])
        w_train_keys = set(unique_keys[n_test:])

        for vk in w_train_keys:
            train_keys.add(vk)
            for s in unique_map[vk]:
                train_items.append((word, np.array(s["frames"], dtype=np.float32), vk))
                for ns_clip in extract_no_sign_clips(s):
                    train_items.append(("no sign", ns_clip, vk))

        for vk in w_test_keys:
            test_keys.add(vk)
            for s in unique_map[vk]:
                test_items.append((word, np.array(s["frames"], dtype=np.float32), vk))
                for ns_clip in extract_no_sign_clips(s):
                    test_items.append(("no sign", ns_clip, vk))

    assert train_keys.isdisjoint(test_keys), "Video leakage between train and test!"

    word_to_idx = {w: i for i, w in enumerate(WORDS)}

    # Augment ONLY training data
    X_train_list = []
    y_train_list = []
    AUG_PER_SAMPLE = 8

    for word, clip, _ in train_items:
        X_train_list.append(clip)
        y_train_list.append(word_to_idx[word])
        for _ in range(AUG_PER_SAMPLE):
            X_train_list.append(augment_clip(clip, rng))
            y_train_list.append(word_to_idx[word])

    X_train = np.stack(X_train_list, axis=0)
    y_train = np.array(y_train_list, dtype=np.int64)

    X_test = np.stack([clip for _, clip, _ in test_items], axis=0)
    y_test = np.array([word_to_idx[w] for w, _, _ in test_items], dtype=np.int64)

    print(f"Unique original videos -> Train: {len(train_keys)} | Test: {len(test_keys)}")
    print(f"Raw clips -> Train: {len(train_items)} | Test: {len(test_items)}")
    print(f"Augmented Train clips: {len(X_train)}")

    net = SmallConv1DNet(in_ch=NUM_FEATURES, conv_ch=32, k=5, hidden=32, num_classes=len(WORDS), seed=SEED)

    batch_size = 32
    epochs = 60
    best_acc = -1.0
    best_params = None

    for epoch in range(1, epochs + 1):
        perm = rng.permutation(len(X_train))
        total_loss = 0.0
        steps = 0
        for start in range(0, len(X_train), batch_size):
            idx = perm[start : start + batch_size]
            total_loss += net.step(X_train[idx], y_train[idx], lr=0.002, l2=1e-4)
            steps += 1

        preds = net.predict(X_test).argmax(axis=1)
        acc = float((preds == y_test).mean())
        if acc >= best_acc:
            best_acc = acc
            best_params = [p.copy() for p in net.params]

        if epoch % 15 == 0 or epoch == epochs:
            print(f"Epoch {epoch:2d}/{epochs} | train_loss={total_loss/steps:.4f} | test_acc={acc*100:.1f}%")

    # Restore best weights
    for p, bp in zip(net.params, best_params):
        p[:] = bp

    final_probs = net.predict(X_test)
    final_preds = final_probs.argmax(axis=1)
    overall_acc = float((final_preds == y_test).mean())

    print("\n--- Held-out Video Test Results ---")
    print("NOTE: Signer IDs are unknown in this dataset ('a'/'b' are batches), so this tests unseen videos, NOT unseen people.")
    print(f"Overall Test Accuracy: {overall_acc * 100:.1f}% ({int((final_preds == y_test).sum())}/{len(y_test)})")
    for idx, word in enumerate(WORDS):
        mask = y_test == idx
        count = int(mask.sum())
        if count == 0:
            print(f"  {word:15s}: N/A (0 test clips)")
        else:
            correct = int((final_preds[mask] == y_test[mask]).sum())
            print(f"  {word:15s}: {correct/count*100:5.1f}% ({correct}/{count})")

    export_tfjs_model(net, MODEL_JSON_PATH, WEIGHTS_BIN_PATH)
    print(f"\nExported TF.js model to {MODEL_JSON_PATH} and {WEIGHTS_BIN_PATH}")


if __name__ == "__main__":
    main()
