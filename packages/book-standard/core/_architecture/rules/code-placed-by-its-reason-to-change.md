---
level: should
fact-type: code-lives-in-layer
about:
  role: code
  concept: code
with: []
tightens: null
---

All **production code** lives in the **layer** that owns its reason to change, beside its consumer.
It lifts to the nearest common level only when a second consumer appears,
and a **library** or a **helper** is placed the same way.

## Why

Code kept away from its reason to change changes apart from what it changes with,
and code lifted before its second consumer guesses at a sharing that may never come —
the common closure principle.

## Examples

```text title="Avoid"
src/
├── features/invoices/application/
│   └── use-cases/commands/issue-invoice.use-case
└── kernel/value-objects/
    └── invoice-number.value-object
```

```text title="Prefer"
src/features/invoices/
├── application/use-cases/commands/issue-invoice.use-case
└── domain/invoice/value-objects/
    └── invoice-number.value-object
```
