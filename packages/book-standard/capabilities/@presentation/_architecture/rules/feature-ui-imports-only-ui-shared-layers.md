---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: component}
with: []
tightens: null
---

Of the **program**'s **code** beyond its **feature**, every **widget** and **component** of a **feature** imports only `libs/ui`, `shared/ui` and the **kernel**. Of the **kernel**, it imports no **port**.

## Why

A widget or a component that imports another shared layer or a port reaches what renders nothing, and a change below the interface reaches the screen.

## Examples

```pseudo title="Avoid"
# orders/presentation/components/orders-table
import { Table } from "libs/ui/table"
import { httpClient } from "libs/http-client"
import { ClockPort } from "kernel/contracts/clock.port"
```

```pseudo title="Prefer"
# orders/presentation/components/orders-table
import { Table } from "libs/ui/table"
import { MoneyText } from "shared/ui/money-text"
import type { Money } from "kernel/types/money"
```
