---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: telemetry-pipelines-mask}
with: []
tightens: null
---

The **telemetry pipeline's mask** is a **module** in ${parameter.libs}/ that knows nothing of the **product** but the keys it is handed.

## Why

A mask written into the product is proven only through the product's specs, and one that knows the product's keys itself changes with every feature that adds one.

## Examples

```text title="Avoid"
src/
└── features/accounts/infrastructure/
    └── telemetry-mask   lists accounts' and
                         orders' keys itself
```

```text title="Prefer"
src/
├── libs/
│   └── telemetry-mask/  masks the keys it is handed
└── root/
    └── telemetry        hands it the secret words
                         and personal fields
```
