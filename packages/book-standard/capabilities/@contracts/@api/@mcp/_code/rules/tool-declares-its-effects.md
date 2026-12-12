---
level: must
fact-type: code-declares-declaration
about:
  role: code
  concept: mcp-tool
with: []
tightens: null
---

Every **MCP tool** declares each of its **effect hints** explicitly,
none making it look safer than it is.
Those are `readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint`,
none left to its default.

## Why

Clients decide from these hints which calls a person confirms,
so a hint left to a default that may not fit the tool, or one declared safer than the tool is,
runs a destructive call no person approved.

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
