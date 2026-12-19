---
title: flakefinder
summary: See which tests pass on retry and which still fail. Run it locally or in GitHub Actions.
category: Developer Tools
role: CLI and CI tooling developer
stack:
  - TypeScript
  - Node.js
  - GitHub Actions
order: 1
featured: true
repository: https://github.com/DJJW26/flakefinder
art: flakefinder.webp
---

## A green rerun can hide the original failure

I wrote flakefinder to wrap the test command a project already uses. It reads the runner’s reports and retries just the failed tests when the runner supports it. If a test is still failing on the last attempt, the build fails. [CLI usage guide](https://github.com/DJJW26/flakefinder/blob/main/docs/USAGE.md)

## What a retry tells you

The repository includes a Jest fixture with two deliberately different failure patterns. This is a simplified trace of the fixture.

```text
                   Attempt 1   Attempt 2   Attempt 3
flaky-counter      FAIL        PASS       —
always-fail        FAIL        FAIL       FAIL

Result: one test recovered, one failure persisted.
Exit code: 1
```

In this run, I’d investigate `flaky-counter` for intermittent failures. It’s `always-fail` that blocks the build. I also test flakefinder against pytest and Go fixtures. [Fixture documentation](https://github.com/DJJW26/flakefinder#development)

## Following a test across builds

A single retry tells me very little. I keep a JSONL history and look for tests that pass and fail on the same commit, recover on retry or flip between builds. The score includes a confidence estimate, so a test with two runs doesn’t look as conclusive as one with a long history. [Scoring and architecture](https://github.com/DJJW26/flakefinder/blob/main/docs/EXPLAINER.md)

The GitHub Action reads test reports, caches that history and can flag new or recurring failures on a pull request. There’s also an HTML dashboard for comparing runs. [GitHub Action guide](https://github.com/DJJW26/flakefinder/blob/main/docs/github-action.md)
