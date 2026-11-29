---
level: must
fact-type: failure-carried-by-value
about: {role: carrier, concept: value}
with: []
tightens: null
---

Where the **language** raises **failures**, every **value** raised is an **error**, never a **string**, a plain object or another **value**. Exempt: the **value** a **framework**'s **contract** has its callers raise to steer it.

## Why

A raised value that is no error has no stack and no code, so no handler recognises it and no log traces it.

## Examples

```pseudo title="Avoid"
if cart.isEmpty then
  throw "cart is empty"
```

```pseudo title="Prefer"
if cart.isEmpty then
  throw new EmptyCartError(cart.id)
```
