---
title: hookline
summary: A terminal UI for capturing, inspecting, and replaying webhooks during local development.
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

An application log may show that a webhook handler failed while leaving the incoming headers or body out of view. Hookline runs a local HTTP listener and shows captured deliveries as they arrive. Its terminal interface lets developers search headers and payloads, filter by method, and inspect the original request. JSONL history keeps captures available after a restart. [Project README](https://github.com/DJJW26/hookline#features)

## Review an edit and replay it

In the documented local recipe, a sample JSON request lands at `/hooks/demo?source=local`. After inspecting the delivery, the developer can edit its body and review the diff before sending it to a test receiver on localhost.

```diff
-{"hello":"world"}
+{"hello":"hookline"}
```

The response tab shows the receiver's status and body. In this example, the local receiver returns HTTP 200 and echoes the request path and edited body, so the developer can verify what reached the handler. [Local capture and replay recipe](https://github.com/DJJW26/hookline/blob/main/docs/RECIPES.md#local-quickstart)

## Keep the request as a regression fixture

A complete text capture can be reviewed and saved as a versioned fixture. The CLI can then replay that fixture against a local test handler, making the same input available after the original debugging session. [Regression fixture recipe](https://github.com/DJJW26/hookline/blob/main/docs/RECIPES.md#webhook-regression-fixtures)
