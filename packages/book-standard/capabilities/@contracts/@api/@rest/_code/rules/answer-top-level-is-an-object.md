---
level: should
fact-type: value-written-in-format
about:
  role: value
  concept: answer
with: []
tightens: null
---

Every REST **answer** whose **message body** is a **JSON payload** is an object at its top level, never a bare array or **value**. A **collection**'s items sit in one of its fields.

## Why

A bare array can never gain a cursor or a count without breaking every caller.

## Examples

```text title="Avoid"
GET /v1/orders HTTP/1.1

[
  { "id": "ord-7", "status": "open" },
  { "id": "ord-8", "status": "shipped" }
]
```

```text title="Prefer"
GET /v1/orders HTTP/1.1

{
  "items": [
    { "id": "ord-7", "status": "open" },
    { "id": "ord-8", "status": "shipped" }
  ],
  "nextCursor": "b3JkLTg"
}
```
