---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: model-prompt
with:
- people
tightens: null
---

All **text** of **prompts** and **model outputs** that reaches logs, traces or metrics is masked of **personal data**.

## Why

A setting turned on to debug one call sends every person's typed text and documents into telemetry, where more people read it for longer.

## Examples

```pseudo title="Avoid"
if telemetrySettings.recordModelText then
  log.debug("triage text", {
    prompt: prompt.messages,
    output: result.text,
  })
```

```pseudo title="Prefer"
if telemetrySettings.recordModelText then
  log.debug("triage text", {
    prompt: maskPersonalData(prompt.messages),
    output: maskPersonalData(result.text),
  })
```
