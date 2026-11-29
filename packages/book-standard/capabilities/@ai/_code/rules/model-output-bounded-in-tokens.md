---
level: must
fact-type: call-carries-value
about: {role: call, concept: language-model-call}
with: []
tightens: null
---

Every **language-model call** sets the most **model tokens** its **model output** may take, sized to its **model task**.

## Why

An output with no limit runs to the language model's maximum, at the price and the latency of the longest answer.

## Examples

```pseudo title="Avoid"
let result = model.generate({
  model: "writer-2025-06-01",
  prompt: buildTicketSummaryPrompt(ticket),
  timeout: 20 seconds,
})
```

```pseudo title="Prefer"
let result = model.generate({
  model: "writer-2025-06-01",
  prompt: buildTicketSummaryPrompt(ticket),
  maxOutputTokens: 300,
  timeout: 20 seconds,
})
```
