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

## Did the customer get credited twice?

> **Two deliveries, one credit**
>
> In my local payment test, the receiver returns HTTP 204 both times. It would send the same replies even if it credited the account twice.

I saved a sample Razorpay payment as a fixture, a file that lets me replay the same event whenever I change the handler. The test receiver remembers the event ID and credits it once. To catch a regression, the test checks the final balance as well as the HTTP responses. [How to replay a fixture](https://github.com/DJJW26/hookline/blob/main/docs/RECIPES.md#webhook-regression-fixtures)

## What happens when the terminal falls behind?

A burst of webhooks can arrive faster than the screen can redraw. I keep the HTTP listener and the history file in a session that runs independently of the terminal interface.

The session tries to save each capture before it queues a screen update. If the display queue fills up, hookline counts missed updates separately from failed saves. That distinction tells me whether to look for a missing request in the history file.

The terminal reads up to 32 captures at a time. The payment test skips the terminal entirely and uses the same replay code. [Follow a webhook through hookline](https://github.com/DJJW26/hookline/blob/main/docs/ARCHITECTURE.md#data-flow-of-one-webhook)
