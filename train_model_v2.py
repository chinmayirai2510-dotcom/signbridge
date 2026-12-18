"""SignBridge sign-to-text training v2 (local only — not for GitHub push yet).

Improvements over train_model.py (Antigravity v1 run):
- Video-grouped 70/15/15 train/val/test split (by word::filename, stratified per word).
- Best checkpoint selected on VALIDATION accuracy only; test set evaluated ONCE at the end.
- Cosine LR decay over 80 epochs. Same augmentation (train-only) and same
  SmallConv1D architecture / TF.js export as train_model.py (imported, not duplicated).
- Signer composition of each split is printed (signer IDs 'a'/'b' in the samples
  JSON are batch labels, not verified identities — so this is unseen-VIDEO
  accuracy, not unseen-signer accuracy).

Input: training_samples/samples_106.json (local copy; see README in repo history).
Output: sign_model.json + sign_model.weights.bin in this folder.
"""
import json
import math
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

from train_model import (
    WORDS,
    SmallConv1DNet,
    augment_clip,
    export_tfjs_model,
    extract_no_sign_clips,
)

HERE = Path(__file__).resolve().parent
INPUT_JSON = HERE / "training_samples" / "samples_106.json"
MODEL_JSON_PATH = HERE / "sign_model.json"
WEIGHTS_BIN_PATH = HERE / "sign_model.weights.bin"
SEED = 42
EPOCHS = 80
AUG_PER_SAMPLE = 8


def split_items(samples, rng):
    """Group by (word, filename); stratified 70/15/15 by unique video."""
    by_word = defaultdict(dict)  # word -> video_key -> [samples]
    for s in samples:
        if s["word"] in WORDS:
            vk = f"{s['word']}::{s['filename']}"
            by_word[s["word"]].setdefault(vk, []).append(s)

    splits = {"train": [], "val": [], "test": []}
    signer_counts = {k: Counter() for k in splits}
    keys = {"train": set(), "val": set(), "test": set()}
    for word in WORDS[:-1]:  # 5 sign words; 'no sign' clips are derived per split
        uniq = sorted(by_word[word].keys())
        rng.shuffle(uniq)
        n = len(uniq)
        n_test = max(1, round(n * 0.15))
        n_val = max(1, round(n * 0.15))
        test_keys = set(uniq[:n_test])
        val_keys = set(uniq[n_test:n_test + n_val])
        train_keys = set(uniq[n_test + n_val:])
        for name, ks in (("train", train_keys), ("val", val_keys), ("test", test_keys)):
            keys[name] |= ks
            for vk in ks:
                for s in by_word[word][vk]:
                    signer_counts[name][s.get("signer", "?")] += 1
                    splits[name].append((word, np.array(s["frames"], dtype=np.float32), vk))
                    for ns_clip in extract_no_sign_clips(s):
                        splits[name].append(("no sign", ns_clip, vk))
    assert keys["train"].isdisjoint(keys["val"]) and keys["train"].isdisjoint(keys["test"]) and keys["val"].isdisjoint(keys["test"])
    return splits, signer_counts, keys


def report(name, net, items, word_to_idx):
    X = np.stack([c for _, c, _ in items], axis=0)
    y = np.array([word_to_idx[w] for w, _, _ in items], dtype=np.int64)
    preds = net.predict(X).argmax(axis=1)
    acc = float((preds == y).mean()) if len(y) else 0.0
    print(f"\n--- {name}: {acc*100:.1f}% ({int((preds==y).sum())}/{len(y)}) ---")
    for idx, word in enumerate(WORDS):
        mask = y == idx
        cnt = int(mask.sum())
        if cnt:
            print(f"  {word:15s}: {float((preds[mask]==y[mask]).mean())*100:5.1f}% ({int((preds[mask]==y[mask]).sum())}/{cnt})")
    return acc


def main():
    rng = np.random.default_rng(SEED)
    raw = json.loads(INPUT_JSON.read_text(encoding="utf-8"))
    samples = raw["samples"]
    splits, signer_counts, keys = split_items(samples, rng)
    print(f"Unique videos -> Train: {len(keys['train'])} | Val: {len(keys['val'])} | Test: {len(keys['test'])}")
    for name in ("train", "val", "test"):
        print(f"  {name}: {len(splits[name])} clips, signers {dict(signer_counts[name])}")

    word_to_idx = {w: i for i, w in enumerate(WORDS)}
    X_train_list, y_train_list = [], []
    for word, clip, _ in splits["train"]:
        X_train_list.append(clip); y_train_list.append(word_to_idx[word])
        for _ in range(AUG_PER_SAMPLE):
            X_train_list.append(augment_clip(clip, rng)); y_train_list.append(word_to_idx[word])
    X_train = np.stack(X_train_list, axis=0); y_train = np.array(y_train_list, dtype=np.int64)
    X_val = np.stack([c for _, c, _ in splits["val"]], axis=0)
    y_val = np.array([word_to_idx[w] for w, _, _ in splits["val"]], dtype=np.int64)
    print(f"Augmented train clips: {len(X_train)} | val clips: {len(X_val)} | test clips: {len(splits['test'])}")

    net = SmallConv1DNet(in_ch=162, conv_ch=32, k=5, hidden=32, num_classes=len(WORDS), seed=SEED)
    best_val_acc, best_params, best_epoch = -1.0, None, -1
    batch_size = 32
    for epoch in range(1, EPOCHS + 1):
        lr = 0.0002 + 0.5 * (0.002 - 0.0002) * (1 + math.cos(math.pi * (epoch - 1) / max(1, EPOCHS - 1)))
        perm = rng.permutation(len(X_train))
        total_loss, steps = 0.0, 0
        for start in range(0, len(X_train), batch_size):
            idx = perm[start:start + batch_size]
            total_loss += net.step(X_train[idx], y_train[idx], lr=lr, l2=1e-4); steps += 1
        val_acc = float((net.predict(X_val).argmax(axis=1) == y_val).mean())
        if val_acc >= best_val_acc:
            best_val_acc, best_epoch = val_acc, epoch
            best_params = [p.copy() for p in net.params]
        if epoch % 10 == 0 or epoch == EPOCHS:
            print(f"Epoch {epoch:2d}/{EPOCHS} | lr={lr:.4f} | train_loss={total_loss/steps:.4f} | val_acc={val_acc*100:.1f}% | best_val={best_val_acc*100:.1f}%@{best_epoch}")
    for p, bp in zip(net.params, best_params):
        p[:] = bp
    print(f"\nBest checkpoint: epoch {best_epoch} (val {best_val_acc*100:.1f}%) — test set evaluated once, now:")
    report("VALIDATION (checkpoint selection set)", net, splits["val"], word_to_idx)
    report("TEST (held-out, unseen videos — NOT unseen signers)", net, splits["test"], word_to_idx)
    export_tfjs_model(net, MODEL_JSON_PATH, WEIGHTS_BIN_PATH)
    print(f"\nExported TF.js model to {MODEL_JSON_PATH} and {WEIGHTS_BIN_PATH}")


if __name__ == "__main__":
    main()
