---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: api-contract
with: []
tightens: shared-format-declared-in-a-schema
---

Every **API** publishes its **API contract** as a document a machine reads.
That **API contract** declares each of the **API**'s **operations** with its **parameters**,
its **answers** and, where its style declares them, its **failures**.

## Why

An operation, a parameter or a failure the contract leaves out, or a contract no machine reads,
is one no generated client offers and no spec checks,
so a caller learns of it only by calling it in production.

## Examples

```text title="Avoid"
orders-api/
├── docs/
│   └── operations.md          operations described in prose
└── src/
```

```text title="Prefer"
orders-api/
├── contract/
│   └── orders.json            operations, parameters, answers, failures
└── src/
```
