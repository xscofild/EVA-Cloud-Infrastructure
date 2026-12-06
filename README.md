# EVA Cloud Infrastructure

Isolated cloud acceptance tests, with synthetic fixtures only. The test implementation lives on the `eva-infra-acceptance` branch; the initial default branch is left unchanged.

| Path | Check |
| --- | --- |
| `.github/workflows/eva-synthetic-runner.yml` | One acceptance push on this branch, standard public `ubuntu-24.04`, 12-minute ceiling |
| `qa/runner-smoke/postgres.mjs` | Two fresh Testcontainers PostgreSQL instances, unique IDs, two rows and no duplicates in each |
| `qa/runner-smoke/browser.mjs` | Three Chromium scenarios: eligible, underage, missing input |
| `qa/runner-smoke/package.json` and lock file | Node.js 24 and locked test dependencies |

The workflow logs the image digest, outcomes, and SHA-256 checksums of the three runner-local traces. It does not publish trace files. Read the PostgreSQL and Chromium step logs separately during acceptance.

No secrets, production connection, deployment, scheduled run, or writes from the workflow. Do not rerun or expand the trigger without explicit approval. The workflow path and branch are the only push filters.
