---
level: must
fact-type: activity-changes-artefact
about:
  role: artefact
  concept: generated-file
with: []
tightens: null
---

Every **generated file** changes only by being generated again from its **source**, never by hand.

## Why

A hand edit to a generated file is lost at the next generation.

## Examples

```text title="Avoid"
edit      src/api/orders-client.gen  # a field's type fixed by hand
```

```text title="Prefer"
edit      api/orders.schema
generate  src/api/orders-client.gen
```
