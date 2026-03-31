from __future__ import annotations

from http import HTTPStatus
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

from dashboard_data import load_run_payload

from api._utils import RUNS_ROOT, respond_json


class handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:  # noqa: N802
        params = parse_qs(urlparse(self.path).query)
        run_id = params.get("id", [None])[0]
        if not run_id:
            self.send_error(HTTPStatus.BAD_REQUEST, "Missing run id")
            return
        try:
            payload = load_run_payload(RUNS_ROOT, run_id)
        except FileNotFoundError as exc:
            self.send_error(HTTPStatus.NOT_FOUND, str(exc))
            return
        respond_json(self, payload)

    def log_message(self, format: str, *args) -> None:
        return
