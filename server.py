#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from dashboard_data import load_comparison_payload, load_run_payload, load_runs_index


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Serve the FairRide run review dashboard.")
    parser.add_argument(
        "--runs-root",
        default=str(Path(__file__).resolve().parent / "dashboard_runs"),
        help="Directory containing FairRide dual-agent run folders. Defaults to the repo snapshot.",
    )
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    return parser


class DashboardHandler(SimpleHTTPRequestHandler):
    runs_root: Path
    static_root: Path

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(self.static_root), **kwargs)

    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path == "/api/runs":
            self.respond_json(load_runs_index(self.runs_root))
            return
        if parsed.path == "/api/run":
            params = parse_qs(parsed.query)
            run_id = params.get("id", [None])[0]
            if not run_id:
                self.send_error(HTTPStatus.BAD_REQUEST, "Missing run id")
                return
            try:
                payload = load_run_payload(self.runs_root, run_id)
            except FileNotFoundError as exc:
                self.send_error(HTTPStatus.NOT_FOUND, str(exc))
                return
            self.respond_json(payload)
            return
        if parsed.path == "/api/compare":
            params = parse_qs(parsed.query)
            anchor_run_id = params.get("anchor", [None])[0]
            if not anchor_run_id:
                self.send_error(HTTPStatus.BAD_REQUEST, "Missing anchor run id")
                return
            try:
                payload = load_comparison_payload(self.runs_root, anchor_run_id)
            except FileNotFoundError as exc:
                self.send_error(HTTPStatus.NOT_FOUND, str(exc))
                return
            self.respond_json(payload)
            return

        super().do_GET()

    def log_message(self, format: str, *args) -> None:
        return

    def respond_json(self, payload: object) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main() -> None:
    args = build_parser().parse_args()
    runs_root = Path(args.runs_root).expanduser().resolve()
    static_root = Path(__file__).resolve().parent / "public"

    if not runs_root.exists():
        raise FileNotFoundError(f"Runs root not found: {runs_root}")
    if not static_root.exists():
        raise FileNotFoundError(f"Public root not found: {static_root}")

    handler_cls = type(
        "ConfiguredDashboardHandler",
        (DashboardHandler,),
        {"runs_root": runs_root, "static_root": static_root},
    )

    server = ThreadingHTTPServer((args.host, args.port), handler_cls)
    print(f"Dashboard running at http://{args.host}:{args.port}")
    print(f"Reading runs from {runs_root}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down dashboard.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
