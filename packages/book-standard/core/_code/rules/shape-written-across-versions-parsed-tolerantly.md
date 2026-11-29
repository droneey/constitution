---
level: must
fact-type: parse-reads-shape
about: {role: shape, concept: cross-version-shape}
with: []
tightens: null
---

Every **shape written across versions**, such as a stored record or a message between the **program**'s instances, is parsed tolerantly.

## Why

A strict parse of a shape two versions write breaks the older one, during a deploy or a rollback, on the first field the newer adds.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/dtos/order-record.dto
let orderRecord = strictObject({
  id: String,
  status: String,
})
```

```pseudo title="Prefer"
# orders/infrastructure/database/dtos/order-record.dto
let orderRecord = looseObject({
  id: String,
  status: String,
})
```
