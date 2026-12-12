---
level: must
fact-type: parse-parses-value
about:
  role: from
  concept: from-outside
with: []
tightens: null
---

Every **value from outside**, in **specs** as in production, is parsed,
by a **schema** or by plain checks that narrow it, before **code** relies on its **type**.

## Why

A type written over unparsed data is a promise the data never made,
and the first unexpected field breaks code far away — parse, don't validate.

## Examples

```pseudo title="Avoid"
let body = await response.json()
let input = body as ShipOrderInput

call shipOrder(input, context)
```

```pseudo title="Prefer"
let body = await response.json()
let input = parseShipOrderInput(body)

call shipOrder(input, context)
```
