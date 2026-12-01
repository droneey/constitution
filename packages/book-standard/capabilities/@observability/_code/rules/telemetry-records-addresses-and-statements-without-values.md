---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: address
with: []
tightens: null
---

Every **address** or database statement a **telemetry signal** records is recorded without the **values** it carries. Such a statement is one to a **store** or another party's database. An **address** is recorded without its query, and a statement holds placeholders for its **values**, never the **values**.

## Why

Instrumentation records an address in full and a statement's text by default, so a token or a key in a query, or a password or a person's data written as a value, reaches every trace and log that holds it.

## Examples

```pseudo title="Avoid"
span.setAttribute("url.full", request.url)  # "/reset?token=..." in every trace
```

```pseudo title="Prefer"
span.setAttribute("url.full", stripQuery(request.url))
```
