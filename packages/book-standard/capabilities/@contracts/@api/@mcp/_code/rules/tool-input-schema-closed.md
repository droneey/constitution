---
level: must
fact-type: parse-reads-shape
about: {role: shape, concept: input-schema}
with: []
tightens: own-shape-parsed-strictly
---

Every **MCP tool**'s **input schema**, its `inputSchema`, refuses an **argument** it does not declare, by `additionalProperties: false`, or by `unevaluatedProperties: false` where the **schema** composes others.

## Why

A language model invents arguments, and an open schema that drops an invented filter lets the model believe the filter was applied.

## Examples

```text title="Avoid"
"inputSchema": {
  "type": "object",
  "properties": {
    "status": { "type": "string", "enum": ["open", "shipped", "cancelled"] }
  }
}
```

```text title="Prefer"
"inputSchema": {
  "type": "object",
  "properties": {
    "status": { "type": "string", "enum": ["open", "shipped", "cancelled"] }
  },
  "additionalProperties": false
}
```
