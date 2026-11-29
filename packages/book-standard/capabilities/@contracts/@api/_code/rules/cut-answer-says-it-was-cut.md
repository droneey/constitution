---
level: must
fact-type: value-holds-value
about: {role: whole, concept: answer}
with: []
tightens: null
---

Every **answer** cut to its maximum **size** says so. It either says how to narrow the **API request** or carries the **cursor** of the rest.

## Why

A silent cut makes its caller believe it saw everything.

## Examples

```text title="Avoid"
{
  "invoiceId": "inv-7",
  "lines": [ ...the first 1000 lines ]
}
```

```text title="Prefer"
{
  "invoiceId": "inv-7",
  "lines": [ ...the first 1000 lines ],
  "cut": true,
  "nextCursor": "c2VxOjEwMDA"
}
```
