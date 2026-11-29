---
level: must
fact-type: call-carries-value
about: {role: call, concept: language-model-call}
with: []
tightens: null
---

Every **language-model call** sets a **timeout** sized to its **model task**, never its **library**'s default.

## Why

A library's default timeout suits the longest generation it supports, often minutes, so a call that hangs holds its caller until then.

## Examples

```pseudo title="Avoid"
let triage = model.generate({
  model: "writer-mini-2025-04-15",
  prompt: buildTicketTriagePrompt(ticket),
  maxOutputTokens: 50,
})
# waits for the library's default of ten minutes
```

```pseudo title="Prefer"
let triage = model.generate({
  model: "writer-mini-2025-04-15",
  prompt: buildTicketTriagePrompt(ticket),
  maxOutputTokens: 50,
  timeout: 5 seconds,
})

let reply = model.generate({
  model: "writer-2025-06-01",
  prompt: buildTicketReplyPrompt(ticket),
  maxOutputTokens: 800,
  timeout: 45 seconds,
})
```
