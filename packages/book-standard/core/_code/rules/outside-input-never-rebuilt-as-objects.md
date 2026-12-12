---
level: must
fact-type: parse-parses-value
about:
  role: from
  concept: outside-input
with: []
tightens: null
---

All **outside input** is read only by a **format** that builds plain data,
never by one that builds objects or runs **code**.

## Why

Such a format runs whatever its sender put in it.

## Examples

```pseudo title="Avoid"
# builds any object the sender names
let cart = deserializeObject(cookie)
```

```pseudo title="Prefer"
let cart = parseCart(parseJson(cookie))
```
