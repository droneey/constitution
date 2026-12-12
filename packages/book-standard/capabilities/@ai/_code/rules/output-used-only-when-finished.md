---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: model-output
with: []
tightens: null
---

Every **model output** is acted on,
stored or handed on as complete only once the **language model** ended it of its own accord.
One shown before then is marked as not complete: as streaming while it streams,
and as unfinished once it stopped, an **unfinished model output** or one a failed **call** cut off.
Every **unfinished model output** ends as an **expected failure** of its own **type**,
never as a complete **answer**.

## Why

A cut or refused output often parses and reads like an answer,
so the program acts on half of one and a person takes the half for the whole.

## Examples

```pseudo title="Avoid"
let result = model.generate(buildTicketReplyCall(ticket))

call replies.save(ticket.id, result.text)
```

```pseudo title="Prefer"
let result = model.generate(buildTicketReplyCall(ticket))

if result.stopReason is not "end" then
  throw new UnfinishedReplyError(ticket.id, result.stopReason)

call replies.save(ticket.id, result.text)
```
