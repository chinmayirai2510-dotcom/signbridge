import json
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

import imageio_ffmpeg

SIGNS_JSON = Path(r"D:\signbridge_project\signbridge\signs.json")
SRC_ROOT = Path(r"D:\signbridge_project\CISLR_dataset\CISLR_v1.5-a_videos")
DST_ROOT = Path(r"D:\signbridge_project\CISLR_dataset\cislr_h264")
FAILURE_LOG = Path(r"D:\signbridge_project\signbridge\convert_h264_failures.log")

MIN_FREE_BYTES = 2 * 1024 * 1024 * 1024  # 2 GB


def collect_signs_videos() -> list[str]:
    """Return sorted unique relative video paths listed in signs.json."""
    signs = json.loads(SIGNS_JSON.read_text(encoding="utf-8"))
    seen: set[str] = set()
    rels: list[str] = []
    for entry in signs.values():
        video_url = entry.get("video", "")
        if video_url.startswith("cislr_videos/"):
            rel = video_url[len("cislr_videos/"):]
            if rel not in seen:
                seen.add(rel)
                rels.append(rel)
    return sorted(rels)


def is_complete_h264(ffmpeg_exe: str, path: Path) -> bool:
    """Return True if path exists, is non-empty, and has a readable H.264 stream."""
    if not path.is_file() or path.stat().st_size == 0:
        return False
    res = subprocess.run([ffmpeg_exe, "-i", str(path)], capture_output=True, text=True)
    return "Video: h264" in res.stderr


def log_failure(src: Path, reason: str) -> None:
    timestamp = datetime.now().isoformat(timespec="seconds")
    with FAILURE_LOG.open("a", encoding="utf-8") as f:
        f.write(f"[{timestamp}] {src} :: {reason}\n")


def main() -> None:
    if not SIGNS_JSON.is_file():
        print(f"ERROR: signs.json not found at {SIGNS_JSON}", file=sys.stderr)
        sys.exit(1)

    DST_ROOT.mkdir(parents=True, exist_ok=True)
    free_bytes = shutil.disk_usage(DST_ROOT).free
    print(f"Free disk space on D: {free_bytes / (1024**3):.2f} GB")

    if free_bytes < MIN_FREE_BYTES:
        print("ERROR: Free disk space is below 2.00 GB. Stopping before conversion.", file=sys.stderr)
        sys.exit(1)

    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    rels = collect_signs_videos()

    pending: list[tuple[Path, Path]] = []
    skipped = 0
    redoing = 0

    for rel in rels:
        src = SRC_ROOT / rel
        dst = DST_ROOT / rel

        # Remove any leftover incomplete temp file
        tmp = dst.with_suffix(".tmp.mp4")
        if tmp.exists():
            tmp.unlink()

        if not src.is_file():
            log_failure(src, "Source file missing")
            continue

        if dst.exists():
            if is_complete_h264(ffmpeg_exe, dst):
                skipped += 1
                continue
            redoing += 1
            dst.unlink()

        pending.append((src, dst))

    print(
        f"Videos in signs.json: {len(rels)} | "
        f"Already converted: {skipped} | "
        f"Incomplete to redo: {redoing} | "
        f"Remaining to convert: {len(pending)}"
    )

    if not pending:
        print("All videos in signs.json are already converted.")
        return

    converted = 0
    failed = 0

    for idx, (src, dst) in enumerate(pending, start=1):
        free_bytes = shutil.disk_usage(DST_ROOT).free
        if free_bytes < MIN_FREE_BYTES:
            print(
                f"STOPPING: Free disk space dropped below 2.00 GB "
                f"({free_bytes / (1024**3):.2f} GB remaining). "
                f"Converted={converted}, Skipped={skipped}, Failed={failed}."
            )
            break

        dst.parent.mkdir(parents=True, exist_ok=True)
        tmp = dst.with_suffix(".tmp.mp4")
        if tmp.exists():
            tmp.unlink()

        cmd = [
            ffmpeg_exe,
            "-y",
            "-i",
            str(src),
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-an",
            str(tmp),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)

        if res.returncode == 0 and tmp.is_file() and tmp.stat().st_size > 0:
            tmp.replace(dst)
            converted += 1
        else:
            if tmp.exists():
                tmp.unlink()
            failed += 1
            err_line = res.stderr.splitlines()[-1] if res.stderr else "unknown ffmpeg error"
            log_failure(src, err_line)

        if idx % 100 == 0 or idx == len(pending):
            print(f"Progress: {idx}/{len(pending)} (converted={converted}, failed={failed})")

    print(f"Finished. Converted={converted}, Skipped={skipped}, Failed={failed}")
    if failed > 0:
        print(f"Failed clips logged to: {FAILURE_LOG}")


if __name__ == "__main__":
    main()
