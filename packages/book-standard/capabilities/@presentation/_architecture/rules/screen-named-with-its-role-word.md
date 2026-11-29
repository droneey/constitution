---
level: must
fact-type: artefact-has-name
about: {role: artefact, concept: screen}
with: []
tightens: null
---

Every **screen**'s **name** ends in its **role word**, its **folder**'s in `-screen` and its **type**'s in `Screen`.

## Why

A screen named like a component must be opened to learn that it is a place of the program, and its type takes the name of the domain type it shows, as a screen `Order` takes the aggregate's, so the file that renders one imports two things of one name.

## Examples

```text title="Avoid"
presentation/screens/
└── order/
    ├── order          Order
    └── <surface>
```

```text title="Prefer"
presentation/screens/
└── order-screen/
    ├── order-screen   OrderScreen
    └── <surface>
```
