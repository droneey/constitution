---
level: must
fact-type: call-carries-value
about:
  role: value
  concept: mcp-result
with:
- accounts
tightens: caller-shaped-result-never-served-from-a-cache-to-another
---

Every **MCP result** shaped by its caller's rights sets its `cacheScope` to `private`,
never `public`.
Such a result is a **list of tools** or a resource read, for one.

## Why

A gateway that caches a public result hands one caller's tools and data to the next.

## Examples

```text title="Avoid"
tools/list answer for a store manager
{
  "resultType": "complete",
  "tools": [ orders_search, orders_refund, staff_list ],
  "ttlMs": 300000,
  "cacheScope": "public"
}
```

```text title="Prefer"
tools/list answer for a store manager
{
  "resultType": "complete",
  "tools": [ orders_search, orders_refund, staff_list ],
  "ttlMs": 300000,
  "cacheScope": "private"
}
```
