#!/usr/bin/env python3
from __future__ import annotations

import argparse
import shutil
from pathlib import Path


REQUIRED_FILES = ("ratings.csv", "summary.md", "prompt_snapshot.md")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Copy a shareable snapshot of FairRide dashboard run artifacts into this repo."
    )
    parser.add_argument(
        "--source-runs-root",
        required=True,
        help="Directory containing the source run folders to snapshot.",
    )
    parser.add_argument(
        "--output-runs-root",
        default=str(Path(__file__).resolve().parent / "dashboard_runs"),
        help="Destination directory for the repo-contained snapshot.",
    )
    return parser


def copy_snapshot(source_root: Path, output_root: Path) -> None:
    if not source_root.exists():
        raise FileNotFoundError(f"Source runs root not found: {source_root}")

    if output_root.exists():
        shutil.rmtree(output_root)
    output_root.mkdir(parents=True)

    copied = 0
    for run_dir in sorted(path for path in source_root.iterdir() if path.is_dir()):
        if not all((run_dir / name).exists() for name in REQUIRED_FILES):
            continue

        destination = output_root / run_dir.name
        destination.mkdir()
        for name in REQUIRED_FILES:
            shutil.copy2(run_dir / name, destination / name)
        copied += 1

    if copied == 0:
        raise RuntimeError(f"No valid run folders found in {source_root}")


def main() -> None:
    args = build_parser().parse_args()
    source_root = Path(args.source_runs_root).expanduser().resolve()
    output_root = Path(args.output_runs_root).expanduser().resolve()
    copy_snapshot(source_root, output_root)
    print(f"Snapshot written to {output_root}")


if __name__ == "__main__":
    main()
