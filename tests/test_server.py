from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

from dashboard_data import (
    load_comparison_payload,
    load_run_payload,
    parse_prompt_snapshot,
)


PROMPT_SNAPSHOT = """# Prompt Snapshot

## System Prompt

```text
System body
```

## Agent 1 Prompt Template

```text
Agent 1 body
```

## Agent 2 Prompt Template

```text
Agent 2 body
```
"""


SUMMARY_TEMPLATE = """# Summary

## Metadata

| Key | Value |
| --- | --- |
| input_file | data/example.parquet |
| model_name | {model_name} |
| provider_name | {provider_name} |
| prompt_version | driver_v1 |
| sample_spec | 10 |
| selection_mode | first_n_rows |
| rows_written | 1 |
| run_timestamp_utc | 2026-03-31T00:00:00Z |
"""


RATINGS_CSV = """hvfhs_license_num,request_datetime,pickup_datetime,dropoff_datetime,PULocationID,DOLocationID,pickup_zone,dropoff_zone,agent1_rating,agent2_rating,agent_rating_delta,agent1_comment,agent2_comment
HV0003,2025-01-01 10:00:00,2025-01-01 10:05:00,2025-01-01 10:20:00,79,161,East Village,Midtown,3,4,1,a1,a2
"""


class ServerTests(unittest.TestCase):
    def test_parse_prompt_snapshot_extracts_sections(self) -> None:
        sections = parse_prompt_snapshot(PROMPT_SNAPSHOT)

        self.assertEqual(
            sections,
            [
                {"title": "System Prompt", "body": "System body"},
                {"title": "Agent 1 Prompt Template", "body": "Agent 1 body"},
                {"title": "Agent 2 Prompt Template", "body": "Agent 2 body"},
            ],
        )

    def test_load_run_payload_includes_prompt_sections(self) -> None:
        with tempfile.TemporaryDirectory() as tmp_dir:
            run_dir = Path(tmp_dir) / "run_1"
            run_dir.mkdir()
            (run_dir / "ratings.csv").write_text(RATINGS_CSV)
            (run_dir / "summary.md").write_text(
                SUMMARY_TEMPLATE.format(
                    model_name="openai/gpt-oss-20b",
                    provider_name="groq",
                )
            )
            (run_dir / "prompt_snapshot.md").write_text(PROMPT_SNAPSHOT)

            payload = load_run_payload(Path(tmp_dir), "run_1")

        self.assertEqual(payload["metadata"]["model_name"], "openai/gpt-oss-20b")
        self.assertEqual(payload["metrics"]["row_count"], 1)
        self.assertEqual(len(payload["prompt_sections"]), 3)
        self.assertEqual(payload["prompt_sections"][1]["title"], "Agent 1 Prompt Template")

    def test_load_comparison_payload_aligns_matching_runs(self) -> None:
        with tempfile.TemporaryDirectory() as tmp_dir:
            root = Path(tmp_dir)
            for run_name, model_name, provider_name, a1, a2, delta in [
                ("run_a", "gpt-4o-mini", "openai", 2, 3, 1),
                ("run_b", "gpt-5-mini", "openai", 4, 4, 0),
            ]:
                run_dir = root / run_name
                run_dir.mkdir()
                (run_dir / "ratings.csv").write_text(
                    RATINGS_CSV.replace(",3,4,1,a1,a2", f",{a1},{a2},{delta},a1-{run_name},a2-{run_name}")
                )
                (run_dir / "summary.md").write_text(
                    SUMMARY_TEMPLATE.format(
                        model_name=model_name,
                        provider_name=provider_name,
                    )
                )
                (run_dir / "prompt_snapshot.md").write_text(PROMPT_SNAPSHOT)

            payload = load_comparison_payload(root, "run_a")

        self.assertEqual(payload["anchor_run_id"], "run_a")
        self.assertEqual(len(payload["cohort_runs"]), 2)
        self.assertEqual(len(payload["comparison_rows"]), 1)
        model_names = sorted(item["model_name"] for item in payload["comparison_rows"][0]["models"])
        self.assertEqual(model_names, ["gpt-4o-mini", "gpt-5-mini"])
        self.assertEqual(payload["comparison_rows"][0]["agent1_spread"], 2.0)
        self.assertEqual(payload["comparison_rows"][0]["agent2_spread"], 1.0)


if __name__ == "__main__":
    unittest.main()
