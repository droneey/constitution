---
level: should
fact-type: code-lies-in-code
about: {role: whole, concept: code}
with: []
tightens: null
---

All **code** takes the longer, plain form over the terse, clever one, holding no trick a reader has to decode. Exempt: a binding form the **language** made for testing the **value** it binds.

## Why

A terse, clever line saves its author a minute and is misread by every later reader, whose change then breaks what they did not decode — keep it simple.

## Examples

```pseudo title="Avoid"
let isEven = not (count & 1)
let hasItems = !!cart.lines.length
```

```pseudo title="Prefer"
let isEven = count % 2 is 0
let hasItems = cart.lines.length > 0
```
