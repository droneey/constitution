---
level: must
fact-type: code-declares-declaration
about: {role: code, concept: mcp-tool}
with: []
tightens: null
---

Every **MCP tool** declares `readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint` explicitly, never leaving one to its default.

## Why

Clients decide from these hints which calls a person confirms, and a missing one falls back to a default that may not fit the tool.

## Examples

```text title="Avoid"
{
  "name": "orders_refund",
  "annotations": {
    "destructiveHint": true
  }
}
```

```text title="Prefer"
{
  "name": "orders_refund",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  }
}
```
