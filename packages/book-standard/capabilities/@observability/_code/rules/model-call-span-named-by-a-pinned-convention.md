---
level: must
fact-type: diagnostic-written-in-format
about: {role: diagnostic, concept: span}
with: [ai]
tightens: null
---

Every field of a **language-model call**'s **span** takes the **name** the version of OpenTelemetry's GenAI conventions the project pins gives it.

## Why

Conventions still in development rename their fields, so names taken from no pinned version change under every query — OpenTelemetry's GenAI conventions.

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
