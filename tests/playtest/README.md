# Autonomous Playtest Runner

Runs multiple playstyle agents in parallel against Sweden Odyssey and produces a unified JSON + Markdown report.

## Commands

- **`npm run playtest`** — Start server (if needed), run all playstyle agents in parallel, write `playtest-reports/playtest-report.json` and `.md`.
- **`npm run playtest:report`** — Print last report and optionally open it (`npm run playtest:report -- --open`).

## Playstyles

| Id | Behavior |
|----|----------|
| first | Always first choice or continue |
| pro | Prefer safe/optimal choices (rope, rest, etc.) |
| discoverer | Prefer exploration (mine, raft, observer) |
| risk-averse | Prefer safest option (wait, return, prudent) |
| speed-runner | First choice / continue only |
| chaos | Random choice index |

## Options

- `--first` or `--tier1` — Run only the `first` policy (single agent).
- `--playstyles=pro,risk-averse` — Run only the listed playstyles.
- `PLAYTEST_BASE_URL=http://localhost:3000` — Use existing server (do not start `serve`).

## Report schema

See the plan: `meta`, `config`, `runs[]` (per-playstyle outcome, segments, events, balance snapshots, emotional moments), and `aggregated` (event coverage, balance summary, emotional counts) when multiple agents run.
