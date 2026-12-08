---
title: flakefinder
summary: A local-first CLI and GitHub Action that show which tests pass on retry and which keep failing.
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

When a build passes on rerun, the team needs to know which tests recovered and which still need attention. Flakefinder wraps an existing test command and reads the machine-readable reports it produces. It can retry only the failed tests when the runner supports that workflow. A failure that survives the final attempt still produces a failing exit code. [CLI usage guide](https://github.com/DJJW26/flakefinder/blob/main/docs/USAGE.md)

## What a retry tells you

The repository includes a Jest fixture with two deliberately different failure patterns. This is a simplified trace of the fixture.

```text
                   Attempt 1   Attempt 2   Attempt 3
flaky-counter      FAIL        PASS       —
always-fail        FAIL        FAIL       FAIL

Result: one test recovered, one failure persisted.
Exit code: 1
```

The recovered test gives the team a lead for investigating flakiness. The persistent failure keeps the build red. The end-to-end suite also exercises real pytest and Go fixtures. [Fixture documentation](https://github.com/DJJW26/flakefinder#development)

## Following a test across builds

The CLI and CI ingestion share a JSONL history. The scoring engine weighs observations such as a test failing and passing on the same commit, recovering on retry, or flipping repeatedly across commits. It reports a score and confidence so readers can see how much evidence supports a verdict. [Scoring and architecture](https://github.com/DJJW26/flakefinder/blob/main/docs/EXPLAINER.md)

The GitHub Action restores that history from the Actions cache, ingests reports the workflow already produces, and can surface new and known flakes in pull request comments. It can also upload an HTML dashboard for reviewing the tests that keep recurring across builds. [GitHub Action guide](https://github.com/DJJW26/flakefinder/blob/main/docs/github-action.md)
