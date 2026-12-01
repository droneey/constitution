---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: enumeration
with: []
tightens: enumeration-in-a-shared-format-declared-extensible
---

Every **enumeration** in a REST **answer** is declared in the **OpenAPI document** as a **string** that lists its known **values**. It lists them in its `examples`, or in an `anyOf` of a closed `enum` of them and a plain **string**, never in a closed `enum` alone. Exempt: a **set** complete by its meaning, such as a sort direction, which stays a closed `enum`.

## Why

A generator and a validator read a JSON Schema `enum` as closed, so the first value added fails every client built before it, and a list of known values each team writes its own way is read by each generator its own way — Zalando's API guidelines.

## Examples

```text title="Avoid"
OrderStatus:
  type: string
  enum:
  - open
  - paid
  - shipped
  - cancelled
```

```text title="Prefer"
OrderStatus:
  type: string
  description: Clients expect values not listed here.
  examples:
  - open
  - paid
  - shipped
  - cancelled
```
