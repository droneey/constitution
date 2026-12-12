---
level: should
fact-type: artefact-lies-beside-artefact
about:
  role: artefact
  concept: contract-suite
with: []
tightens: null
---

Every **port**'s **contract suite** and **fake** sit in the **folder of specs** beside the **port**,
in its **port owner**'s `${parameter.contract}/`.

## Why

A suite or a fake kept beside one adapter or one spec is not found by the next,
which copies the fake or answers to no suite,
and one kept away from its port is missed when the port changes.

## Examples

```text title="Avoid"
features/orders/
├── application/contracts/
│   └── payment.port
└── infrastructure/payment-provider/__tests__/
    ├── payment.adapter.integration.test
    └── payment.suite
```

```text title="Prefer"
features/orders/
├── application/contracts/
│   ├── payment.port
│   └── __tests__/
│       ├── payment.fake
│       └── payment.suite
└── infrastructure/payment-provider/__tests__/
    └── payment.adapter.integration.test
```
