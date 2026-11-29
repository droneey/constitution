---
level: should
fact-type: artefact-imports-artefact
about: {role: importer, concept: unit}
with: []
tightens: null
---

Every **unit** that uses a **type** it does not declare imports it from the **type**'s home, or from a **surface** that re-exports it.

## Why

A type reached through a file that only happens to import it moves when that file changes, and its reader cannot tell which declaration is the type's home.

## Examples

```pseudo title="Avoid"
# reports/monthly-report
import { Invoice } from "reports/invoice-helpers"  # re-exports it, and is no surface
```

```pseudo title="Prefer"
# reports/monthly-report
import { Invoice } from "invoices"
```
