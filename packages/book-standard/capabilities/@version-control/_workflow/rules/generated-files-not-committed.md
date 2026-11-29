---
level: must
fact-type: change-includes-artefact
about: {role: artefact, concept: generated-file}
with: []
tightens: null
---

No **generated file** is committed. Exempt: a **file** the **code** imports that a **check** of a fresh **clone** needs before any step runs, and a copy kept for readers outside the **code**, such as a **schema** an editor fetches by its **address**.

## Why

A committed build output drifts from its source and fills every diff, while a fresh clone's type check needs the generated files the code imports, and a reader outside the code finds a copy only where it is committed.

## Examples

```text title="Avoid"
tracked
  src/orders/order
  build/orders/order.bundle
  build/orders/order.map
```

```text title="Prefer"
tracked
  src/orders/order

ignored
  build/
```
