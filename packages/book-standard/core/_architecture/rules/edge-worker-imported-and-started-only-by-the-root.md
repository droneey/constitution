---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: code}
with: []
tightens: null
---

No **code** but the **composition root** imports or starts an **edge worker**. Exempt: a **spec**, and the **surface** through which a **package** offers the **edge worker** to its consumers.

## Why

An edge worker imported or started past the root runs where no one place lists what the program starts, and a spec can replace it only by patching the import.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
import { startOutboxRelay } from "infrastructure/outbox"

startOutboxRelay(database)
```

```pseudo title="Prefer"
# root/main
import { startOutboxRelay } from "infrastructure/outbox"

stop.release(startOutboxRelay(database, eventPort))
```
