---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: value}
with: []
tightens: null
---

Every statement to a **store** or another party's database that a **telemetry signal** records holds placeholders for its **values**, never the **values**.

## Why

Instrumentation records a statement's text by default, so a password or a person's data written as a value reaches every trace that holds it.

## Examples

```pseudo title="Avoid"
span.setAttribute("db.query.text", "select id from customers where email = 'ann@shop.example'")
```

```pseudo title="Prefer"
span.setAttribute("db.query.text", "select id from customers where email = ?")
```
