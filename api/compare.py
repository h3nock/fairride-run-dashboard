from __future__ import annotations

from http import HTTPStatus
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

from dashboard_data import load_comparison_payload

from api._utils import RUNS_ROOT, respond_json


class handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:  # noqa: N802
        params = parse_qs(urlparse(self.path).query)
        anchor_run_id = params.get("anchor", [None])[0]
        if not anchor_run_id:
            self.send_error(HTTPStatus.BAD_REQUEST, "Missing anchor run id")
            return
        try:
            payload = load_comparison_payload(RUNS_ROOT, anchor_run_id)
        except FileNotFoundError as exc:
            self.send_error(HTTPStatus.NOT_FOUND, str(exc))
            return
        respond_json(self, payload)

    def log_message(self, format: str, *args) -> None:
        return
