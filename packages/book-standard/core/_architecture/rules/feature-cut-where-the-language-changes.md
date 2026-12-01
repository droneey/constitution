---
level: should
fact-type: artefact-conveys-meaning
about:
  role: artefact
  concept: feature
with: []
tightens: null
---

Every **feature** is cut where the **ubiquitous language** and its **domain model** change. Inside it each **word** has one meaning and it holds one **domain model**, never cut per **interface**, kind of stored record or **entity**; two **features** that share an **aggregate** or its rules to say what they do are one **feature**.

## Why

A feature cut finer than its model duplicates the model and translates between its copies on every call, and one that spans two languages gives a word two meanings inside it — bounded context, in the stricter form that makes each feature one.

## Examples

```text title="Avoid"
features/
├── order-api/      the HTTP routes
├── order-worker/   the queue jobs
├── order-items/    a stored record
└── order-totals/   one entity
```

```text title="Prefer"
features/
├── ordering/   Order: a cart bought
├── shipping/   Shipment: parcels sent
└── billing/    Invoice: money owed
```
