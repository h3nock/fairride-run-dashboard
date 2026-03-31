# FairRide Run Dashboard

Shareable dashboard for reviewing `FairRide` dual-agent run artifacts.

## Repo Snapshot

This repo contains a snapshot of the run artifacts under `dashboard_runs/`.

To refresh that snapshot from a local `FairRide` checkout:

```bash
python3 export_runs_snapshot.py --source-runs-root /path/to/FairRide/outputs/dual_agent_runs
```

## Run

```bash
python3 server.py
```

Then open:

```text
http://127.0.0.1:8765
```

## Views

- `/` for single-run review
- `/compare.html` for cross-model comparison
- `/matrix.html` for all-model matrix review

## What it reads

Each run directory should contain:

- `ratings.csv`
- `summary.md`
- `prompt_snapshot.md`

## Notes

- `public/` contains the frontend assets used by both the local server and Vercel.
- `api/` contains Vercel Python endpoints for `runs`, `run`, and `compare`.
- The local server defaults to the repo snapshot but still accepts `--runs-root` if you want to point at another artifact directory.
