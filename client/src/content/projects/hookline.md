---
title: hookline
summary: Capture a webhook, edit the payload and replay it against a local server, all from the terminal.
category: Developer Tools
role: CLI and terminal UI developer
stack:
  - Go
  - Bubble Tea
order: 2
featured: true
repository: https://github.com/DJJW26/hookline
art: hookline.webp
---

## Reproduce a webhook on demand

A webhook fails. The log shows a 500, but what did the sender actually send? I built hookline to listen locally and keep the original headers and body. I can search the requests in my terminal and reopen them after a restart. [Project README](https://github.com/DJJW26/hookline#features)

## Review an edit and replay it

Here’s a small example. I send JSON to `/hooks/demo?source=local`, change the greeting and check the diff before replaying it against localhost.

```diff
-{"hello":"world"}
+{"hello":"hookline"}
```

The test server replies with HTTP 200 and echoes the path and edited body. I can check both in the response tab. [Local capture and replay recipe](https://github.com/DJJW26/hookline/blob/main/docs/RECIPES.md#local-quickstart)

## Keep the request as a regression fixture

If the request reproduces a bug, I can save the text capture as a versioned fixture and replay it against a local handler after the fix. [Regression fixture recipe](https://github.com/DJJW26/hookline/blob/main/docs/RECIPES.md#webhook-regression-fixtures)
