---
level: must
fact-type: value-has-measure
about:
  role: value
  concept: argument
with: []
tightens: null
---

Every **argument** an **MCP tool**'s `inputSchema` declares is bounded by its **type**,
by its range or its **values**, and by its length.
The `inputSchema` refuses an **argument** it does not declare, by `additionalProperties: false`,
or by `unevaluatedProperties: false` where it composes other **schemas**.

## Why

A language model fills an unbounded argument with whatever it imagines,
and the server spends what the model chose.

## Examples

```text title="Avoid"
"properties": {
  "query": { "type": "string" },
  "limit": { "type": "integer" }
}
```

```text title="Prefer"
"properties": {
  "query": { "type": "string", "minLength": 1, "maxLength": 200 },
  "limit": { "type": "integer", "minimum": 1, "maximum": 50 }
}
```
