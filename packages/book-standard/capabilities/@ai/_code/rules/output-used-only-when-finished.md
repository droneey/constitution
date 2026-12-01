---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: model-output
with: []
tightens: null
---

Every **model output** is acted on, stored or handed on only once the **language model** ended it of its own accord. One shown before then is marked as not complete: as streaming while it streams, and as unfinished once it stopped, an **unfinished model output** or one a failed **call** cut off. Of **unfinished model outputs**, only one that failed its **schema** is asked for again. Every **unfinished model output** ends as an **expected failure** of its own **type**, never as a complete **answer**. Exempt: from the first sentence, an **unfinished model output**, such as a stopped **answer**, as **text** stored with the **expected failure** it ended in and handed to the model only as the history of its conversation.

## Why

A cut or refused output often parses and reads like an answer, so the program acts on half of one and a person takes the half for the whole.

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
