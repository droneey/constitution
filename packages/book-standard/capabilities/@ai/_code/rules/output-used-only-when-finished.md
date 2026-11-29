---
level: must
fact-type: code-uses-value
about: {role: value, concept: model-output}
with: []
tightens: null
---

Every **model output** is acted on, stored or handed to another step only once the **language model** ended it of its own accord. Exempt: an **unfinished model output**, such as a stopped **answer**, as **text** stored with the **expected failure** it ended in and handed to the model only as the history of its conversation.

## Why

A cut or refused output often parses and reads like an answer, and the program then acts on half of one.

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
