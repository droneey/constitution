---
level: should
fact-type: occurrence-recorded-in-diagnostic
about: {role: diagnostic, concept: span}
with: [ai]
tightens: null
---

Every **language-model call**'s **span** carries its usage: the model requested and the model that answered, the **model tokens** in, cached and out, and why its **output** stopped.

## Why

Without these fields cost, latency and a change of behaviour cannot be traced to a language model and a prompt.

## Examples

```pseudo title="Avoid"
let request = triageTicketRequest(ticket)
let span = tracer.startSpan("chat " + request.model)
let result = model.generate(request)

call span.setAttributes({
  "gen_ai.request.model": request.model,
  "gen_ai.response.model": result.model,
})
call span.end()
```

```pseudo title="Prefer"
let request = triageTicketRequest(ticket)
let span = tracer.startSpan("chat " + request.model)
let result = model.generate(request)

call span.setAttributes({
  "gen_ai.request.model": request.model,
  "gen_ai.response.model": result.model,
  "gen_ai.usage.input_tokens": result.usage.inputTokens,
  "gen_ai.usage.cache_read.input_tokens": result.usage.cachedTokens,
  "gen_ai.usage.output_tokens": result.usage.outputTokens,
  "gen_ai.response.finish_reasons": [result.stopReason],
})
call span.end()
```
