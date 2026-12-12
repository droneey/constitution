---
level: must
fact-type: diagnostic-written-in-format
about:
  role: diagnostic
  concept: span
with:
- ai
tightens: null
---

Every **language-model call**'s **span** carries its usage,
the model requested and the model that answered, the **model tokens** in, cached and out,
and why its **output** stopped,
under the field **names** of the version of OpenTelemetry's GenAI conventions the project pins.

## Why

Without usage, cost and a change of behaviour cannot be traced to a model and a prompt,
and names from no pinned version change under every query — OpenTelemetry's GenAI conventions.

## Examples

```pseudo title="Avoid"
call span.setAttributes({
  "llm.model": request.model,
  "llm.prompt_tokens": result.usage.inputTokens,
  "llm.completion_tokens": result.usage.outputTokens,
})
```

```pseudo title="Prefer"
let genAi = semanticConventions("gen_ai", { revision: "4f1c2e9" })

call span.setAttributes({
  [genAi.requestModel]: request.model,
  [genAi.usageInputTokens]: result.usage.inputTokens,
  [genAi.usageOutputTokens]: result.usage.outputTokens,
})
```
