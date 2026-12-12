---
level: should
fact-type: code-offers-code
about:
  role: offered
  concept: mcp-tool
with: []
tightens: null
---

Everything a **tool server** lets a **language model** reach alone is served through an
**MCP tool**.
The **MCP tool** hands it in its **answer** or in a resource its **answer** links to.
A resource or a prompt alone serves only what the host or the **user** chooses.

## Why

The host attaches resources and the user picks prompts,
so a language model whose client loads only tools never sees them.

## Examples

```text title="Avoid"
resources/list
  { "uri": "policies://returns", "name": "Returns policy" }

tools/list
  { "name": "orders_start_return", ... }
```

```text title="Prefer"
resources/list
  { "uri": "policies://returns", "name": "Returns policy" }

tools/list
  { "name": "orders_start_return", ... }
  { "name": "policies_get_returns", ... }

policies_get_returns answer
{
  "content": [{
    "type": "resource_link",
    "uri": "policies://returns",
    "name": "Returns policy"
  }]
}
```
