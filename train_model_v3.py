"""SignBridge sign-to-text training v3 — expanded vocabulary (local only).

Generalizes train_model_v2.py: word list comes from the samples JSON (unique
words present, plus derived 'no sign'), proper video-grouped train/val/test
split, checkpoint selected on VALIDATION only, test evaluated once at the end.

Usage:
  python train_model_v3.py --samples <samples.json> [--out-dir <dir>] [--epochs 80]

Defaults: --samples training_samples/samples_106.json --out-dir . (this folder)
"""
import argparse
import json
import math
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

import train_model as tm

HERE = Path(__file__).resolve().parent
SEED = 42
AUG_PER_SAMPLE = 8


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--samples", default=str(HERE / "training_samples" / "samples_106.json"))
    ap.add_argument("--out-dir", default=str(HERE))
    ap.add_argument("--epochs", type=int, default=80)
    args = ap.parse_args()

    rng = np.random.default_rng(SEED)
    raw = json.loads(Path(args.samples).read_text(encoding="utf-8"))
    samples = raw["samples"]
    words = sorted({s["word"] for s in samples} | {"no sign"})
    # Keep a stable, readable class order: existing starter words first (if present),
    # then the rest alphabetically, 'no sign' last.
    preferred = ["hello", "how are you", "alright", "good morning", "good afternoon"]
    ordered = [w for w in preferred if w in words] + sorted(w for w in words if w not in preferred and w != "no sign") + ["no sign"]
    words = ordered
    tm.WORDS = words  # export_tfjs_model metadata reads this module global
    print(f"Classes ({len(words)}): {words}")

    by_word = defaultdict(dict)
    for s in samples:
        vk = f"{s['word']}::{s['filename']}"
        by_word[s["word"]].setdefault(vk, []).append(s)

    splits = {"train": [], "val": [], "test": []}
    signer_counts = {k: Counter() for k in splits}
    keys = {"train": set(), "val": set(), "test": set()}
    for word in words[:-1]:
        uniq = sorted(by_word[word].keys())
        rng.shuffle(uniq)
        n = len(uniq)
        n_test = max(1, round(n * 0.15)) if n >= 3 else 0
        n_val = max(1, round(n * 0.15)) if n >= 3 else 0
        test_keys = set(uniq[:n_test])
        val_keys = set(uniq[n_test:n_test + n_val])
        train_keys = set(uniq[n_test + n_val:])
        if not train_keys:
            train_keys = set(uniq)
            val_keys, test_keys = set(), set()
        for name, ks in (("train", train_keys), ("val", val_keys), ("test", test_keys)):
            keys[name] |= ks
            for vk in ks:
                for s in by_word[word][vk]:
                    signer_counts[name][str(s.get("signer", "?"))] += 1
                    splits[name].append((word, np.array(s["frames"], dtype=np.float32), vk))
                    for ns_clip in tm.extract_no_sign_clips(s):
                        splits[name].append(("no sign", ns_clip, vk))
    assert keys["train"].isdisjoint(keys["val"]) and keys["train"].isdisjoint(keys["test"]) and keys["val"].isdisjoint(keys["test"])
    print(f"Unique videos -> Train: {len(keys['train'])} | Val: {len(keys['val'])} | Test: {len(keys['test'])}")
    for name in ("train", "val", "test"):
        print(f"  {name}: {len(splits[name])} clips, signers {dict(signer_counts[name])}")

    word_to_idx = {w: i for i, w in enumerate(words)}
    X_train_list, y_train_list = [], []
    for word, clip, _ in splits["train"]:
        X_train_list.append(clip); y_train_list.append(word_to_idx[word])
        for _ in range(AUG_PER_SAMPLE):
            X_train_list.append(tm.augment_clip(clip, rng)); y_train_list.append(word_to_idx[word])
    X_train = np.stack(X_train_list, axis=0); y_train = np.array(y_train_list, dtype=np.int64)
    def XY(items):
        return (np.stack([c for _, c, _ in items], axis=0),
                np.array([word_to_idx[w] for w, _, _ in items], dtype=np.int64)) if items else (None, None)
    X_val, y_val = XY(splits["val"])
    print(f"Augmented train clips: {len(X_train)} | val: {0 if X_val is None else len(X_val)} | test: {len(splits['test'])}")

    net = tm.SmallConv1DNet(in_ch=162, conv_ch=32, k=5, hidden=32, num_classes=len(words), seed=SEED)
    best_val_acc, best_params, best_epoch = -1.0, None, -1
    epochs = args.epochs
    for epoch in range(1, epochs + 1):
        lr = 0.0002 + 0.5 * (0.002 - 0.0002) * (1 + math.cos(math.pi * (epoch - 1) / max(1, epochs - 1)))
        perm = rng.permutation(len(X_train))
        total_loss, steps = 0.0, 0
        for start in range(0, len(X_train), 32):
            idx = perm[start:start + 32]
            total_loss += net.step(X_train[idx], y_train[idx], lr=lr, l2=1e-4); steps += 1
        if X_val is not None:
            val_acc = float((net.predict(X_val).argmax(axis=1) == y_val).mean())
        else:
            val_acc = float((net.predict(X_train[:200]).argmax(axis=1) == y_train[:200]).mean())
        if val_acc >= best_val_acc:
            best_val_acc, best_epoch = val_acc, epoch
            best_params = [p.copy() for p in net.params]
        if epoch % 10 == 0 or epoch == epochs:
            print(f"Epoch {epoch:2d}/{epochs} | lr={lr:.4f} | train_loss={total_loss/steps:.4f} | val_acc={val_acc*100:.1f}% | best={best_val_acc*100:.1f}%@{best_epoch}")
    for p, bp in zip(net.params, best_params):
        p[:] = bp

    def report(name, items):
        if not items:
            print(f"\n--- {name}: (none) ---"); return
        X, y = XY(items)
        preds = net.predict(X).argmax(axis=1)
        print(f"\n--- {name}: {float((preds==y).mean())*100:.1f}% ({int((preds==y).sum())}/{len(y)}) ---")
        for idx, word in enumerate(words):
            mask = y == idx
            if mask.sum():
                print(f"  {word:15s}: {float((preds[mask]==y[mask]).mean())*100:5.1f}% ({int((preds[mask]==y[mask]).sum())}/{int(mask.sum())})")

    print(f"\nBest checkpoint: epoch {best_epoch} (val {best_val_acc*100:.1f}%)")
    report("VALIDATION", splits["val"])
    report("TEST (held-out, unseen videos — NOT unseen signers)", splits["test"])
    out = Path(args.out_dir)
    tm.export_tfjs_model(net, out / "sign_model.json", out / "sign_model.weights.bin")
    print(f"\nExported TF.js model ({len(words)} classes) to {out}")


if __name__ == "__main__":
    main()
