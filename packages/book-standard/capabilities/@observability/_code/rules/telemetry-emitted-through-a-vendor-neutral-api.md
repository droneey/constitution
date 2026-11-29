---
level: should
fact-type: diagnostic-written-through-artefact
about: {role: diagnostic, concept: telemetry-signal}
with: []
tightens: null
---

Every **span** and **metric** is emitted through one vendor-neutral API, never a backend's own.

## Why

Telemetry signals emitted through a vendor's own API tie every instrumented line to that vendor, so a change of backend is a change of code, and the libraries that instrument themselves through the neutral API go unseen.

## Examples

```pseudo title="Avoid"
# libs/trace-middleware/trace-work-item
import { apm } from "acme-apm-agent"

let transaction = apm.startTransaction(operation)
```

```pseudo title="Prefer"
# libs/trace-middleware/trace-work-item
import { tracer } from "telemetry-api"

let span = tracer.startSpan(operation)
```
