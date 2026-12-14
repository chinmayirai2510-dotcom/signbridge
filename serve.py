import mimetypes
import os
import re
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

HOST = "127.0.0.1"
PORT = 8126

WEB_ROOT = Path(r"D:\signbridge_project\signbridge").resolve()
H264_VIDEOS_ROOT = Path(r"D:\signbridge_project\CISLR_dataset\cislr_h264").resolve()
VIDEOS_ROOT = Path(r"D:\signbridge_project\CISLR_dataset\CISLR_v1.5-a_videos").resolve()

ALLOWED_WEB_EXTS = {".html", ".css", ".js", ".json", ".bin", ".mp4", ".txt", ".svg", ".png", ".ico"}
ALLOWED_VIDEO_EXTS = {".mp4"}


class SignBridgeHandler(BaseHTTPRequestHandler):
    def do_HEAD(self) -> None:
        self._serve(head_only=True)

    def do_GET(self) -> None:
        self._serve(head_only=False)

    def _resolve_target(self, url_path: str) -> Path | None:
        clean_path = unquote(urlparse(url_path).path)

        if clean_path == "/":
            clean_path = "/index.html"

        if clean_path.startswith("/cislr_videos/"):
            rel = clean_path[len("/cislr_videos/"):].lstrip("/")
            if not rel:
                return None
            for root in (H264_VIDEOS_ROOT, VIDEOS_ROOT):
                target = (root / rel).resolve()
                if not target.is_relative_to(root):
                    continue
                if target.suffix.lower() in ALLOWED_VIDEO_EXTS and target.is_file():
                    return target
            return None

        rel = clean_path.lstrip("/")
        if not rel:
            return None
        target = (WEB_ROOT / rel).resolve()
        if not target.is_relative_to(WEB_ROOT):
            return None
        if target.suffix.lower() not in ALLOWED_WEB_EXTS or not target.is_file():
            return None
        return target

    def _serve(self, head_only: bool) -> None:
        target = self._resolve_target(self.path)
        if target is None:
            self.send_error(HTTPStatus.NOT_FOUND, "Not found")
            return

        file_size = target.stat().st_size
        content_type, _ = mimetypes.guess_type(str(target))
        if not content_type:
            content_type = "application/octet-stream"

        range_header = self.headers.get("Range")
        if range_header:
            match = re.match(r"bytes=(\d*)-(\d*)", range_header.strip())
            if not match:
                self.send_error(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                return
            start_str, end_str = match.groups()
            start = int(start_str) if start_str else 0
            end = int(end_str) if end_str else file_size - 1
            if start >= file_size or end < start:
                self.send_error(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                return
            end = min(end, file_size - 1)
            length = end - start + 1

            self.send_response(HTTPStatus.PARTIAL_CONTENT)
            self.send_header("Content-Type", content_type)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
            self.send_header("Content-Length", str(length))
            self.end_headers()

            if not head_only:
                self._send_file_range(target, start, length)
            return

        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", content_type)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(file_size))
        self.end_headers()

        if not head_only:
            self._send_file_range(target, 0, file_size)

    def _send_file_range(self, target: Path, start: int, length: int) -> None:
        chunk_size = 64 * 1024
        with target.open("rb") as f:
            f.seek(start)
            remaining = length
            while remaining > 0:
                data = f.read(min(chunk_size, remaining))
                if not data:
                    break
                try:
                    self.wfile.write(data)
                except BrokenPipeError:
                    break
                remaining -= len(data)


class LocalHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = False


def main() -> None:
    server = LocalHTTPServer((HOST, PORT), SignBridgeHandler)
    print(f"SignBridge server listening on http://{HOST}:{PORT}/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
