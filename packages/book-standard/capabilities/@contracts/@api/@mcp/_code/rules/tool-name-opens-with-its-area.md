---
level: should
fact-type: name-opens-with-word
about:
  role: name
  concept: name
with: []
tightens: null
---

Every **MCP tool**'s **name** opens with the area it belongs to.

## Why

A client that gathers tools from several servers prefixes their names itself, by a server name that need not be unique, so a name that opens with its area is what keeps two alike tools apart in the language model's context, which otherwise calls the wrong one — the MCP specification (2026-07-28).

## Examples

```text title="Avoid"
search
cancel
get_status
```

```text title="Prefer"
orders_search
orders_cancel
shipments_get_status
```
