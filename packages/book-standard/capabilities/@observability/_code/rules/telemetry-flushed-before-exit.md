---
level: must
fact-type: code-runs-work
about:
  role: runner
  concept: program
with: []
tightens: stopping-program-ends-its-work-in-flight
---

Every **program** told to stop flushes the **telemetry signals** it holds in buffers
before it exits, within the bound of its stop.

## Why

The telemetry signals of the last seconds, often the ones that explain the stop,
are otherwise lost with the process.

## Examples

```pseudo title="Avoid"
# root/stop
function stop(server)
  await server.close()
  exitProcess()  # the last seconds' spans and records lost
```

```pseudo title="Prefer"
# root/stop
function stop(server, telemetry)
  await server.close()
  await telemetry.flush({ within: stopBound })
  exitProcess()
```
