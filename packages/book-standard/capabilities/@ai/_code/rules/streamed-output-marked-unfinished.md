---
level: must
fact-type: value-has-measure
about: {role: value, concept: model-output}
with: []
tightens: null
---

Every **model output** shown before the **language model** ended it of its own accord is marked as not complete. One still streaming is marked as streaming, and one that stopped, an **unfinished model output** or one a failed **call** cut off, as unfinished.

## Why

A person who reads an answer still streaming, or one that stopped half way, takes the half for the whole answer unless it says it is not complete.

## Examples

```pseudo title="Avoid"
let text = ""

for chunk in model.stream(buildTicketReplyCall(ticket))
  text = text + chunk.text
  call view.show({ text })
```

```pseudo title="Prefer"
let text = ""
let stream = model.stream(buildTicketReplyCall(ticket))

try
  for chunk in stream
    text = text + chunk.text
    call view.show({ text, state: "streaming" })
catch error
  call view.show({ text, state: "unfinished" })
  throw error

call view.show({
  text,
  state: if stream.stopReason is "end" then "complete" else "unfinished",
})
```
