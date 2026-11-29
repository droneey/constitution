---
level: must
fact-type: artefact-has-name
about: {role: artefact, concept: widget}
with: []
tightens: null
---

Every **widget**'s **name** ends in its **role word**, its **folder**'s in `-widget` and its **type**'s in `Widget`.

## Why

A widget named like a presentational component must be opened to learn that it loads data, and the check that keeps widgets out of presentational components cannot find it.

## Examples

```text title="Avoid"
features/orders/presentation/widgets/
└── orders-summary/
    ├── orders-summary          OrdersSummary
    └── <surface>
```

```text title="Prefer"
features/orders/presentation/widgets/
└── orders-summary-widget/
    ├── orders-summary-widget   OrdersSummaryWidget
    └── <surface>
```
