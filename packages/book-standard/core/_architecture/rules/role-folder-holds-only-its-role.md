---
level: should
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: role-folder
with: []
tightens: null
---

Every **role folder** holds only members of the role the vocabulary gives it:
`${parameter.helper-folder}/` only pure **helpers** with no meaning of the **product**,
and `${parameter.constant-folder}/`
and `${parameter.type-folder}/` only **vocabulary with no behaviour**.

## Why

A member kept in another role's folder is not found where its role is looked for,
and a helper with an effect or a meaning of the product hides behaviour
where no layer's rules reach it.

## Examples

```text title="Avoid"
features/orders/domain/order/
├── utils/
│   ├── round-half-even.utils
│   └── order-discount.utils       applies the loyalty discount
└── constants/
    └── order-limits.constants
```

```text title="Prefer"
features/orders/domain/order/
├── utils/
│   └── round-half-even.utils
├── services/
│   └── order-discount.service
└── constants/
    └── order-limits.constants
```
