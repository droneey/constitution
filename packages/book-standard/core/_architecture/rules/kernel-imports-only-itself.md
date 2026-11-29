---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: kernel}
with: []
tightens: null
---

Of the **program**'s **code** the **kernel** imports only itself. Beyond it, it imports only the data **files** its **values** are read from, the **standard library** and the installed **dependencies** its role admits.

## Why

Everything depends on the kernel, so a change in anything it imports reaches every feature at once — the stable dependencies principle.

## Examples

```pseudo title="Avoid"
# kernel/value-objects/money.value-object
import Currency from "features/billing"

type Money = {
  cents: Integer,
  currency: Currency,
}
```

```pseudo title="Prefer"
# kernel/value-objects/money.value-object
import Currency from "./currency.value-object"

type Money = {
  cents: Integer,
  currency: Currency,
}
```
