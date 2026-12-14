import csv
import json
import os
import re
from pathlib import Path

DATASET_CSV = Path(r"D:\signbridge_project\CISLR_dataset\dataset.csv")
VIDEOS_ROOT = Path(r"D:\signbridge_project\CISLR_dataset\CISLR_v1.5-a_videos")
OUTPUT_JSON = Path(r"D:\signbridge_project\signbridge\signs.json")


def normalize_gloss(text: str) -> str:
    cleaned = text.strip().lower()
    cleaned = re.sub(r"['’`]", "", cleaned)
    cleaned = re.sub(r"[^a-z0-9\s]", " ", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def index_videos(videos_root: Path) -> dict[str, str]:
    """Recursively index .mp4 files under videos_root by filename stem (uid)."""
    video_map: dict[str, str] = {}
    for root, _, files in os.walk(videos_root):
        for fname in files:
            if fname.lower().endswith(".mp4"):
                full_path = Path(root) / fname
                uid = full_path.stem
                rel_posix = full_path.relative_to(videos_root).as_posix()
                video_map.setdefault(uid, rel_posix)
    return video_map


def main() -> None:
    if not DATASET_CSV.is_file():
        raise FileNotFoundError(f"dataset.csv not found: {DATASET_CSV}")
    if not VIDEOS_ROOT.is_dir():
        raise FileNotFoundError(f"Videos folder not found: {VIDEOS_ROOT}")

    video_map = index_videos(VIDEOS_ROOT)
    signs: dict[str, dict] = {}
    all_glosses: set[str] = set()
    missing_rows: list[tuple[str, str]] = []
    total_rows = 0
    invalid_rows = 0

    with DATASET_CSV.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            total_rows += 1
            uid = (row.get("uid") or "").strip()
            raw_gloss = (row.get("gloss") or "").strip()
            duration = (row.get("duration") or "").strip()
            category = (row.get("category") or "").strip()

            if not uid or not raw_gloss or raw_gloss.upper() == "#N/A":
                invalid_rows += 1
                continue

            key = normalize_gloss(raw_gloss)
            if not key:
                invalid_rows += 1
                continue

            all_glosses.add(key)

            rel_video = video_map.get(uid)
            if not rel_video:
                missing_rows.append((uid, raw_gloss))
                continue

            if key not in signs:
                signs[key] = {
                    "uid": uid,
                    "gloss": raw_gloss,
                    "duration": duration,
                    "category": category,
                    "video": f"cislr_videos/{rel_video}",
                }

    glosses_without_video = sorted(all_glosses - set(signs.keys()))

    OUTPUT_JSON.write_text(
        json.dumps(signs, ensure_ascii=False, separators=(",", ":"), sort_keys=True),
        encoding="utf-8",
    )

    print(f"CSV rows read:              {total_rows}")
    print(f"Invalid/#N/A rows skipped:  {invalid_rows}")
    print(f"MP4 files found on disk:    {len(video_map)}")
    print(f"Unique valid glosses:       {len(all_glosses)}")
    print(f"Glosses written to JSON:    {len(signs)}")
    print(f"Missing video rows:         {len(missing_rows)}")
    print(f"Glosses with NO video:      {len(glosses_without_video)}")
    if missing_rows:
        print("Sample missing rows (first 10):", missing_rows[:10])
    if glosses_without_video:
        print("Sample glosses with no video (first 10):", glosses_without_video[:10])
    print(f"Wrote {OUTPUT_JSON}")


if __name__ == "__main__":
    main()
