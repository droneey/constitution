---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: consumer-owned-dependency}
with: []
tightens: null
---

No **distributed package** bundles a **consumer-owned dependency**.

## Why

A bundled copy runs beside the consumer's own, so the package configures or plugs into a copy the consumer never sees and the two drift apart.

## Examples

```text title="Avoid"
packed price-kit-widgets 2.1.0
└── dist/
    ├── index
    └── vendor/
        └── ui-framework/   a copy of the host framework
```

```text title="Prefer"
packed price-kit-widgets 2.1.0
└── dist/
    └── index

manifest of price-kit-widgets
  peer dependencies
    ui-framework   >=18.0.0
```
