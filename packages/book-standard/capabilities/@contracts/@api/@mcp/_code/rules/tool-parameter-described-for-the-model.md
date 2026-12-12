---
level: must
fact-type: function-takes-parameter
about:
  role: function
  concept: mcp-tool
with: []
tightens: null
---

Every **parameter** of an **MCP tool** says what it holds, in what **format** and in what unit.

## Why

A language model fills an argument from its parameter's description alone,
so a format or a unit the description leaves out becomes a wrong argument.

## Examples

```text title="Avoid"
"properties": {
  "placedAfter": { "type": "string" },
  "amount": { "type": "integer" }
}
```

```text title="Prefer"
"properties": {
  "placedAfter": {
    "type": "string",
    "description": "Earliest time an order was placed, as an ISO 8601 date-time in UTC, such as 2026-11-01T00:00:00Z."
  },
  "amount": {
    "type": "integer",
    "description": "Amount to refund, in minor units of the order's currency, such as 1250 for 12.50 EUR."
  }
}
```
