---
level: must
fact-type: data-port-serves-value
about:
  role: value
  concept: aggregate
with: []
tightens: null
---

Every **aggregate** the **program** stores has one **aggregate repository**.

## Why

Two repositories of one aggregate load and save it two ways,
so a change made through one is not checked or versioned as the other expects.

## Examples

```text title="Avoid"
orders/application/contracts/
├── order-repository.port           finds and saves Order
└── archived-order-repository.port  finds and saves Order too
```

```text title="Prefer"
orders/application/contracts/
├── order-repository.port           finds and saves Order
└── order-queries.port              reads orders, archived ones too
```
