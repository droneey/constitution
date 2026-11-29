---
level: must
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: telemetry-signal}
with: []
tightens: null
---

Every measure, attribute or resource of a **telemetry signal** that a stable semantic convention of OpenTelemetry names takes that **name**, its unit and its attributes. Such **names** include that of an HTTP server's **request** **duration** and that of the service.

## Why

A measure named its own way differs between two services of one project, and every backend needs a mapping of its own before it can read it — OpenTelemetry's semantic conventions.

## Examples

```pseudo title="Avoid"
let requestTime = meter.histogram("request_time_ms")

requestTime.record(elapsedMs, { route: request.route, code: answer.status })
```

```pseudo title="Prefer"
let requestDuration = meter.histogram("http.server.request.duration", { unit: "s" })

requestDuration.record(elapsedSeconds, {
  "http.request.method": request.method,
  "http.route": request.route,
  "http.response.status_code": answer.status
})
```
