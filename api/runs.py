from __future__ import annotations

from http.server import BaseHTTPRequestHandler

from dashboard_data import load_runs_index

from api._utils import RUNS_ROOT, respond_json


class handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:  # noqa: N802
        respond_json(self, load_runs_index(RUNS_ROOT))

    def log_message(self, format: str, *args) -> None:
        return
