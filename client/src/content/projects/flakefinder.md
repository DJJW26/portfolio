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

## Which test should block the build?

In the example above, `flaky-counter` passes on its second attempt. I’d still want to know why it failed the first time. The other test, `always-fail`, exhausts its retries and keeps the build red.

I built flakefinder around the test command a project already uses. Where the runner supports it, I retry only the failures. That saves work on a large suite, but running one test in isolation can hide a dependency on the test before it. For those bugs I can rerun the whole suite. [Retry options](https://github.com/DJJW26/flakefinder/blob/main/docs/USAGE.md)

## How much history can a file handle?

> **About 90 ms**
>
> Time to generate a report from 150,000 test observations in the original benchmark. This measures the reporting step after the tests have run.

I kept the history in a plain file, with one JSON record per line. I can inspect it by hand, and if a line is damaged, flakefinder can skip it and read the rest. When several jobs share that file, a write lock makes them take turns. [Storage decisions and benchmarks](https://github.com/DJJW26/flakefinder/blob/main/docs/EXPLAINER.md#part-8--design-decisions-and-rejected-alternatives)

## What changed on this pull request?

The GitHub Action caches that history between builds. It can flag a test that keeps switching between pass and fail on the same commit. I include a confidence estimate so a test with two runs carries less weight than one with a long history. [GitHub Action guide](https://github.com/DJJW26/flakefinder/blob/main/docs/github-action.md)
