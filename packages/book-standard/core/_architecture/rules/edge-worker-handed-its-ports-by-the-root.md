---
level: must
fact-type: code-receives-dependency
about: {role: code, concept: edge-worker}
with: []
tightens: null
---

Every **edge worker** receives from the **composition root** the **ports** it hands its **work** to.

## Why

An edge worker that builds or imports the ports it hands its work to knows the adapters behind them, and forms with them a hidden second program beside the domain.

## Examples

```pseudo title="Avoid"
# infrastructure/outbox/outbox-relay.worker
function startOutboxRelay(database)
  let events = createEventPortAdapter()
  ...
```

```pseudo title="Prefer"
# infrastructure/outbox/outbox-relay.worker
function startOutboxRelay(database, events: EventPort)
  ...

# root/main
stop.release(startOutboxRelay(database, eventPort))
```
