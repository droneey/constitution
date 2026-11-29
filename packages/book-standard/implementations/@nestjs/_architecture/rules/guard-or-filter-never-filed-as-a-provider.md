---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: unit}
with: []
tightens: null
---

Every **guard** and **exception filter** is a **unit** of its **presentation**, never a provider in ${parameter.framework-provider}/.

## Why

A guard or a filter filed among the providers hides a decision every operation shares from the presentation that answers for it.

## Examples

```text title="Avoid"
src/presentation/
├── bindings/index.ts
└── providers/
    ├── session.guard.ts
    ├── errors.filter.ts
    ├── timing.interceptor.ts
    └── index.ts
```

```text title="Prefer"
src/presentation/
├── bindings/
│   ├── session.guard.ts
│   ├── errors.filter.ts
│   └── index.ts
└── providers/
    ├── timing.interceptor.ts
    └── index.ts
```
