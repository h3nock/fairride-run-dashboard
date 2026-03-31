from __future__ import annotations

import json
from http import HTTPStatus
from pathlib import Path


RUNS_ROOT = Path(__file__).resolve().parent.parent / "dashboard_runs"


def respond_json(handler, payload: object, status: int = HTTPStatus.OK) -> None:
    body = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)
