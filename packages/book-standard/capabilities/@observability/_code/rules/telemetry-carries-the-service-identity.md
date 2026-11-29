---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: telemetry-signal}
with: []
tightens: null
---

Every **telemetry signal** carries its service's **name**, its version and the **deployment environment** it runs in.

## Why

Telemetry signals of several services and releases meet in one collector, and one without them cannot be traced to the code that wrote it.

## Examples

```pseudo title="Avoid"
# root/telemetry
let telemetry = createTelemetry({
  exporter: otlpExporter({ endpoint: config.otlpEndpoint })
})
```

```pseudo title="Prefer"
# root/telemetry
let telemetry = createTelemetry({
  exporter: otlpExporter({ endpoint: config.otlpEndpoint }),
  resource: {
    "service.name": "shop",
    "service.version": build.version,
    "deployment.environment.name": config.environmentName
  }
})
```
