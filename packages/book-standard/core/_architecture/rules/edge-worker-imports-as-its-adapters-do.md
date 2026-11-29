---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: edge-worker}
with: []
tightens: null
---

Every **edge worker** imports only what the **adapters** of its **adapter module** may import.

## Why

Adapters that know each other or their callers form a hidden second program beside the domain.

## Examples

```pseudo title="Avoid"
# infrastructure/outbox/outbox-relay.worker
import { placeOrder } from "features/orders/application/use-cases/commands"
```

```pseudo title="Prefer"
# infrastructure/outbox/outbox-relay.worker
import { EventPort } from "kernel"
import { readOutbox } from "./outbox-reader"
```
