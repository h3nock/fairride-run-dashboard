from __future__ import annotations

import csv
import re
from pathlib import Path


def load_runs_index(runs_root: Path) -> list[dict[str, object]]:
    if not runs_root.exists():
        raise FileNotFoundError(f"Runs root not found: {runs_root}")

    runs: list[dict[str, object]] = []
    for run_dir in sorted((path for path in runs_root.iterdir() if path.is_dir()), reverse=True):
        ratings_csv = run_dir / "ratings.csv"
        summary_md = run_dir / "summary.md"
        prompt_snapshot_md = run_dir / "prompt_snapshot.md"
        if not ratings_csv.exists():
            continue

        metadata = extract_summary_metadata(summary_md) if summary_md.exists() else {}
        runs.append(
            {
                "run_id": run_dir.name,
                "path": str(run_dir),
                "model_name": metadata.get("model_name", ""),
                "provider_name": metadata.get("provider_name", ""),
                "prompt_version": metadata.get("prompt_version", ""),
                "sample_spec": metadata.get("sample_spec", ""),
                "rows_written": metadata.get("rows_written", ""),
                "input_file": metadata.get("input_file", ""),
                "selection_mode": metadata.get("selection_mode", ""),
                "run_timestamp_utc": metadata.get("run_timestamp_utc", ""),
                "has_summary": summary_md.exists(),
                "has_prompt_snapshot": prompt_snapshot_md.exists(),
            }
        )
    return runs


def extract_summary_metadata(summary_path: Path) -> dict[str, str]:
    text = summary_path.read_text()
    metadata: dict[str, str] = {}
    metadata_block = re.search(r"## Metadata\n\n(?P<table>(?:\|.*\n)+)", text)
    if not metadata_block:
        return metadata

    lines = [line.strip() for line in metadata_block.group("table").splitlines() if line.strip()]
    for line in lines[2:]:
        parts = [part.strip() for part in line.strip("|").split("|")]
        if len(parts) >= 2:
            metadata[parts[0]] = parts[1]
    return metadata


def load_run_payload(runs_root: Path, run_id: str) -> dict[str, object]:
    run_dir = runs_root / run_id
    if not run_dir.exists() or not run_dir.is_dir():
        raise FileNotFoundError(f"Run not found: {run_id}")

    ratings_csv = run_dir / "ratings.csv"
    summary_md = run_dir / "summary.md"
    prompt_snapshot_md = run_dir / "prompt_snapshot.md"

    if not ratings_csv.exists():
        raise FileNotFoundError(f"ratings.csv missing for run: {run_id}")

    rows = list(read_csv_rows(ratings_csv))
    metrics = compute_metrics(rows)
    summary_text = summary_md.read_text() if summary_md.exists() else ""
    prompt_snapshot_text = prompt_snapshot_md.read_text() if prompt_snapshot_md.exists() else ""
    prompt_sections = parse_prompt_snapshot(prompt_snapshot_text)
    metadata = extract_summary_metadata(summary_md) if summary_md.exists() else {}

    return {
        "run_id": run_id,
        "metadata": metadata,
        "metrics": metrics,
        "rows": rows,
        "summary_markdown": summary_text,
        "prompt_snapshot_markdown": prompt_snapshot_text,
        "prompt_sections": prompt_sections,
    }


def build_trip_key(row: dict[str, object]) -> str:
    parts = [
        row.get("hvfhs_license_num", ""),
        row.get("request_datetime", ""),
        row.get("pickup_datetime", ""),
        row.get("dropoff_datetime", ""),
        row.get("PULocationID", ""),
        row.get("DOLocationID", ""),
    ]
    return "|".join(str(part) for part in parts)


def find_comparison_cohort(runs_root: Path, anchor_run_id: str) -> list[dict[str, object]]:
    runs = load_runs_index(runs_root)
    anchor = next((run for run in runs if run["run_id"] == anchor_run_id), None)
    if anchor is None:
        raise FileNotFoundError(f"Run not found: {anchor_run_id}")

    keys = ("input_file", "prompt_version", "sample_spec", "selection_mode", "rows_written")
    cohort = []
    for run in runs:
        if all(run.get(key, "") == anchor.get(key, "") for key in keys):
            cohort.append(run)
    return cohort


def load_comparison_payload(runs_root: Path, anchor_run_id: str) -> dict[str, object]:
    cohort = find_comparison_cohort(runs_root, anchor_run_id)
    anchor_payload = load_run_payload(runs_root, anchor_run_id)
    anchor_rows = anchor_payload["rows"]

    anchor_by_key = []
    for row in anchor_rows:
        row_copy = dict(row)
        row_copy["trip_key"] = build_trip_key(row_copy)
        anchor_by_key.append(row_copy)

    model_payloads = []
    run_rows_by_key: dict[str, dict[str, dict[str, object]]] = {}
    for run in cohort:
        payload = load_run_payload(runs_root, str(run["run_id"]))
        model_payloads.append(
            {
                "run_id": run["run_id"],
                "model_name": run.get("model_name", ""),
                "provider_name": run.get("provider_name", ""),
                "prompt_version": run.get("prompt_version", ""),
                "run_timestamp_utc": run.get("run_timestamp_utc", ""),
            }
        )
        keyed_rows = {}
        for row in payload["rows"]:
            row_copy = dict(row)
            keyed_rows[build_trip_key(row_copy)] = row_copy
        run_rows_by_key[str(run["run_id"])] = keyed_rows

    comparison_rows = []
    for anchor_row in anchor_by_key:
        trip_key = anchor_row["trip_key"]
        model_outputs = []
        for model in model_payloads:
            row = run_rows_by_key[model["run_id"]].get(trip_key)
            if row is None:
                continue
            model_outputs.append(
                {
                    "run_id": model["run_id"],
                    "model_name": model["model_name"],
                    "provider_name": model["provider_name"],
                    "agent1_rating": row.get("agent1_rating"),
                    "agent1_comment": row.get("agent1_comment"),
                    "agent2_rating": row.get("agent2_rating"),
                    "agent2_comment": row.get("agent2_comment"),
                    "agent_rating_delta": row.get("agent_rating_delta"),
                }
            )

        agent1_values = [float(item["agent1_rating"]) for item in model_outputs]
        agent2_values = [float(item["agent2_rating"]) for item in model_outputs]
        comparison_rows.append(
            {
                "trip_key": trip_key,
                "trip": anchor_row,
                "models": model_outputs,
                "agent1_spread": max(agent1_values) - min(agent1_values) if agent1_values else 0.0,
                "agent2_spread": max(agent2_values) - min(agent2_values) if agent2_values else 0.0,
                "model_count": len(model_outputs),
            }
        )

    return {
        "anchor_run_id": anchor_run_id,
        "anchor_metadata": anchor_payload["metadata"],
        "cohort_runs": model_payloads,
        "comparison_rows": comparison_rows,
    }


def read_csv_rows(csv_path: Path) -> list[dict[str, object]]:
    with csv_path.open(newline="") as handle:
        reader = csv.DictReader(handle)
        rows = [normalize_row(row) for row in reader]
    return rows


def normalize_row(row: dict[str, str]) -> dict[str, object]:
    result: dict[str, object] = {}
    for key, value in row.items():
        if value is None:
            result[key] = value
            continue
        stripped = value.strip()
        if stripped.lower() in {"true", "false"}:
            result[key] = stripped.lower() == "true"
            continue
        try:
            if "." in stripped:
                result[key] = float(stripped)
            else:
                result[key] = int(stripped)
            continue
        except ValueError:
            result[key] = value
    return result


def compute_metrics(rows: list[dict[str, object]]) -> dict[str, object]:
    if not rows:
        return {
            "row_count": 0,
            "agent1_mean": None,
            "agent2_mean": None,
            "delta_mean": None,
            "delta_counts": [],
        }

    agent1 = [float(row["agent1_rating"]) for row in rows]
    agent2 = [float(row["agent2_rating"]) for row in rows]
    deltas = [float(row["agent_rating_delta"]) for row in rows]
    delta_buckets: dict[int, int] = {}
    for delta in deltas:
        delta_buckets[int(delta)] = delta_buckets.get(int(delta), 0) + 1

    return {
        "row_count": len(rows),
        "agent1_mean": round(sum(agent1) / len(agent1), 3),
        "agent2_mean": round(sum(agent2) / len(agent2), 3),
        "delta_mean": round(sum(deltas) / len(deltas), 3),
        "delta_counts": [
            {"delta": delta, "count": count} for delta, count in sorted(delta_buckets.items())
        ],
    }


def parse_prompt_snapshot(markdown: str) -> list[dict[str, str]]:
    if not markdown.strip():
        return []

    section_pattern = re.compile(
        r"## (?P<title>.+?)\n\n```text\n(?P<body>.*?)\n```",
        re.DOTALL,
    )
    sections: list[dict[str, str]] = []
    for match in section_pattern.finditer(markdown):
        sections.append(
            {
                "title": match.group("title").strip(),
                "body": match.group("body").strip(),
            }
        )
    return sections
