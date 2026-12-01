---
level: must
fact-type: code-imports-dependency
about:
  role: importer
  concept: production-code
with: []
tightens: null
---

All **production code** imports only the **dependencies** it runs on, never one whose one job is building, testing or linting the **program**.

## Why

A tool imported by the program ships with it, and its next release changes the program without anyone choosing it.

## Examples

```pseudo title="Avoid"
# infrastructure/system/order-id-source.adapter
import { fakeData } from "fake-data-generator"

function createOrderIdSource()
  return { next: function() return fakeData.uuid() }
```

```pseudo title="Prefer"
# infrastructure/system/order-id-source.adapter
import { randomUuid } from "std/random"

function createOrderIdSource()
  return { next: function() return randomUuid() }
```
