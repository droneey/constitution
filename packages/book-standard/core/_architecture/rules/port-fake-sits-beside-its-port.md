---
level: should
fact-type: artefact-lies-beside-artefact
about: {role: artefact, concept: fake}
with: []
tightens: null
---

Every **port**'s **fake** sits in the **folder of specs** beside the **port**, in its **port owner**'s ${parameter.contract}/.

## Why

A fake kept beside one spec is copied by the next, and one kept away from its port is missed when the port changes.

## Examples

```text title="Avoid"
features/orders/
└── application/
    ├── contracts/
    │   └── payment.port
    └── use-cases/commands/__tests__/
        ├── pay-order.use-case.test
        └── payment.fake
```

```text title="Prefer"
features/orders/
└── application/
    ├── contracts/
    │   ├── payment.port
    │   └── __tests__/
    │       └── payment.fake
    └── use-cases/commands/__tests__/
        └── pay-order.use-case.test
```
