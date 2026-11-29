---
level: must
fact-type: diagnostic-written-through-artefact
about: {role: diagnostic, concept: log-record}
with: []
tightens: null
---

Every **log record**, and every record the **program**'s **libraries** or the server running it log, passes the one **telemetry pipeline**.

## Why

A record that bypasses the pipeline skips the mask and the trace id, and lands in a second format nobody parses.

## Examples

```pseudo title="Avoid"
# root/run
let logger = createLogger({ sink: telemetryPipeline(stdout) })
let server = createHttpServer({ logger: true })  # its own records, its own format
let client = new StoreClient(config.databaseUrl, { log: consoleLog })
```

```pseudo title="Prefer"
# root/run
let logger = createLogger({ sink: telemetryPipeline(stdout) })
let server = createHttpServer({ logger: logger.child({ component: "http" }) })
let client = new StoreClient(config.databaseUrl, { log: logger.child({ component: "store" }) })
```
