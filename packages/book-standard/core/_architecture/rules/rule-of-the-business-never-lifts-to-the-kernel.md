---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: business-rule
with: []
tightens: null
---

Every **rule of the business** several **features** need lies in the **feature** whose language owns
it, never in the **kernel**.
Where it spans them, it lies in the **domain model** of the **composition module**
that combines them.
No **domain service**, and no **expected failure** a **rule of the business** raises,
lifts to the **kernel**.
Exempt: a **rule of the business** that is a **value object**'s check,
with the **failures** it raises.

## Why

A rule in the kernel changes every feature at once while no one feature's language decides it,
and its failure lifted alone leaves the kernel naming a refusal of a rule it does not hold —
shared kernel.
The other features ask the owning feature through ports of their own,
and a value object's checks lift with it.

## Examples

```text title="Avoid"
src/kernel/
├── services/
│   └── loyalty-discount.service      used by checkout and invoices
└── errors/
    └── discount-not-allowed.error
```

```text title="Prefer"
src/features/loyalty/domain/membership/
├── services/
│   └── loyalty-discount.service
└── errors/
    └── discount-not-allowed.error
src/features/invoices/application/contracts/
└── loyalty-discount.port             answered by loyalty in composition
```
