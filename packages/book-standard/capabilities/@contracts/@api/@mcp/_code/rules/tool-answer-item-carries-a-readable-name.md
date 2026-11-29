---
level: should
fact-type: value-holds-value
about: {role: whole, concept: answer}
with: []
tightens: null
---

Every item in an **MCP tool**'s **answer** carries a human-readable **name** beside its **identifier**.

## Why

A language model tells its person which item it acted on only by a name the person knows, so an identifier alone leaves it to guess or to show the person a code.

## Examples

```text title="Avoid"
customers_search answer
{
  "customers": [
    { "customerId": "cus_19ab" }
  ]
}
```

```text title="Prefer"
customers_search answer
{
  "customers": [
    { "customerId": "cus_19ab", "name": "Lypova Bakery" }
  ]
}
```
