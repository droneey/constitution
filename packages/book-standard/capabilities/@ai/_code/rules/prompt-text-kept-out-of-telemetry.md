---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: model-prompt
with: []
tightens: null
---

All **text** of **prompts** and **model outputs** stays out of logs, traces and metrics by default.
It reaches them only through a **setting** that is off by default.

## Why

Prompts carry what people typed, the documents they hold and the business's own text,
and telemetry keeps that text longer and shows it to more people.

## Examples

```pseudo title="Avoid"
log.info("ticket triaged", {
  ticketId: ticket.id,
  prompt: prompt.messages,
  output: result.text,
})
```

```pseudo title="Prefer"
let telemetrySettings = { recordModelText: false }

log.info("ticket triaged", {
  ticketId: ticket.id,
  stopReason: result.stopReason,
})

if telemetrySettings.recordModelText then
  log.debug("triage text", {
    prompt: maskPersonalData(prompt.messages),
    output: maskPersonalData(result.text),
  })
```
