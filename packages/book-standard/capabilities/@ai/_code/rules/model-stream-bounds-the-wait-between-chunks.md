---
level: must
fact-type: call-carries-value
about: {role: call, concept: language-model-call}
with: []
tightens: null
---

Every streamed **language-model call** bounds the wait between two of its chunks.

## Why

A stream that stalls without closing holds its caller until its whole timeout runs out, long after the first missing chunk showed it had stopped.

## Examples

```pseudo title="Avoid"
let stream = model.stream({
  model: "writer-2025-06-01",
  prompt: buildTicketReplyPrompt(ticket),
  maxOutputTokens: 800,
  timeout: 60 seconds,
})

for chunk in stream
  draft = draft + chunk.text
```

```pseudo title="Prefer"
let stream = model.stream({
  model: "writer-2025-06-01",
  prompt: buildTicketReplyPrompt(ticket),
  maxOutputTokens: 800,
  timeout: 60 seconds,
  chunkTimeout: 10 seconds,
})

for chunk in stream
  draft = draft + chunk.text
```
