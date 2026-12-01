---
level: must
fact-type: change-includes-artefact
about:
  role: artefact
  concept: generated-file
with: []
tightens: null
---

The **repository history** holds no **generated file**, no **file** local to one machine and no **working note**. Files local to one machine, such as the **local environment file** and a **person**'s overrides of the project's **tools**, are on the **ignore list**. **Working notes** live in the **working-notes folder**, ${parameter.working-notes-folder}/. A committed example of the **local environment file** holds only placeholders, never a real **value**. Exempt: a **generated file** the **code** imports that a **check** of a fresh **clone** needs, a copy kept for readers outside the **code**, and a **working note** kept as an **entry of the decision record**.

## Why

A committed build output drifts from its source, a machine's file overwrites everyone else's setup, and a working note committed misleads every later reader.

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
