---
level: must
fact-type: code-imports-dependency
about:
  role: dependency
  concept: dependency
with: []
tightens: null
---

Every **dependency** is reached only through its **published entries**,
never through its internal **paths**.
Every **package** others import declares its **published entries** in its **manifest**,
so that no other **path** of it can be imported.

## Why

Internal paths change between releases without notice,
so code that reaches one breaks at an update no changelog warned of.

## Examples

```pseudo title="Avoid"
import { parseIso }
  from "dates/internal/iso"

let due = parseIso(invoice.dueDate)
```

```pseudo title="Prefer"
import { parseIso } from "dates"

let due = parseIso(invoice.dueDate)
```
