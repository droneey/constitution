---
level: should
fact-type: artefact-lies-beside-artefact
about: {role: artefact, concept: contract-suite}
with: []
tightens: null
---

Every **port**'s **contract suite** sits in the **folder of specs** beside the **port**, in its **port owner**'s ${parameter.contract}/.

## Why

A suite kept beside one adapter is not found by the next adapter or the fake, which then answer to no suite.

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
