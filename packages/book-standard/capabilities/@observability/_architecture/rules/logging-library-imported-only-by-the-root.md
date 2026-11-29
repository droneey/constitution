---
level: must
fact-type: artefact-imports-artefact
about: {role: imported, concept: library}
with: []
tightens: null
---

Only the **composition root** imports the **library** that writes the **logging facade**'s records to their sinks. Exempt: that **library** where it is also the facade.

## Why

A unit that imports the logging library is bound to it past the facade, so replacing the library, or reading its records in a spec, means changing every such unit.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
import { createLogger } from "log-library"

let logger = createLogger({ name: "orders" })
```

```pseudo title="Prefer"
# root/logging
import { createLogger } from "log-library"

let logger = createLogger({ sink: telemetryPipeline(stdout) })

# orders/infrastructure/database/order-repository.adapter
function createOrderRepository({ client, logger })
```
