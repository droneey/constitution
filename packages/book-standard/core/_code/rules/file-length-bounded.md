---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: file}
with: []
tightens: null
---

Every **file** of **code** the project writes holds at most ${parameter.max-file-lines} lines. Exempt: **test code**, a **generated file**, a **document** and data.

## Why

Past this size a file no longer fits in a reader's head as a whole, so a change to it is made without seeing what else it touches.

## Examples

```text title="Avoid"
orders/application/use-cases/commands/
└── place-order.use-case     812 lines
```

```text title="Prefer"
orders/application/use-cases/commands/
└── place-order/
    ├── place-order.use-case  96 lines
    └── steps/
        ├── price-lines      140 lines
        ├── apply-discounts  210 lines
        └── reserve-stock    170 lines
```
