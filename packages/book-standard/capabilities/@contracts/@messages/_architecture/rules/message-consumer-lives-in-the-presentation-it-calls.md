---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: message-consumer
with: []
tightens: null
---

Every **message consumer** that is no **edge worker** lives in the `${parameter.message-consumer}/`
of the **presentation** whose **operation** it calls.
It sits in a **file** of its own.

## Why

A message consumer kept apart from the work it starts changes in a second place whenever
that work does, and the reader of the feature misses a way work enters it.

## Examples

```text title="Avoid"
src/features/shipping/
├── presentation/
│   └── bindings/commands/dispatch-shipment
└── infrastructure/broker/
    └── order-paid
```

```text title="Prefer"
src/features/shipping/
└── presentation/
    ├── bindings/commands/dispatch-shipment
    └── consumers/
        └── order-paid
```
