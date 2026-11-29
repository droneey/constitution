---
level: must
fact-type: code-uses-value
about: {role: value, concept: effect-hint}
with: []
tightens: null
---

No **effect hint** an **MCP tool** declares makes the **MCP tool** look safer than it is.

## Why

A client lets a call it believes safe run unconfirmed, so a wrong hint runs a destructive call no person approved.

## Examples

```text title="Avoid"
{
  "name": "orders_cancel",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": false
  }
}
```

```text title="Prefer"
{
  "name": "orders_cancel",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": false
  }
}
```
