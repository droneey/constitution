---
level: should
fact-type: diagnostic-written-through-artefact
about: {role: diagnostic, concept: telemetry-signal}
with: []
tightens: null
---

Every **telemetry signal** reaches its backend over OTLP, or a **log record** through a collector that reads the **program**'s structured **log**. Exempt: a **metric** served at an OpenMetrics endpoint that a collector reads.

## Why

A telemetry signal sent by a vendor's own protocol ties the program's setup to that vendor, so a change of backend is a change of every exporter, while a metric served in the open OpenMetrics format ties it to none — OpenTelemetry, and OpenMetrics.

## Examples

```pseudo title="Avoid"
# root/telemetry
let telemetry = createTelemetry({
  exporter: acmeApmExporter({ apiKey: config.acmeApiKey })
})
```

```pseudo title="Prefer"
# root/telemetry
let telemetry = createTelemetry({
  exporter: otlpExporter({ endpoint: config.otlpEndpoint })
})
```
