---
level: should
fact-type: code-lies-in-artefact
about: {role: container, concept: module}
with: []
tightens: null
---

Every `mixin` that reads the **trace id** lives in the **module** of ${parameter.libs}/ that holds the **trace middleware**.

## Why

The instance's `mixin` reads the id the middleware enters, so with the two ends in different modules a change to how one keeps the id leaves the other reading nothing, and the records lose the id unseen.

It builds on `trace-middleware-kept-in-libs`.

## Examples

```text title="Avoid"
src/
├── libs/tracing/
│   ├── trace-middleware.ts
│   └── index.ts
└── root/
    ├── trace-mixin.ts
    └── logger.ts
```

```text title="Prefer"
src/
├── libs/tracing/
│   ├── trace-middleware.ts
│   ├── trace-mixin.ts
│   └── index.ts
└── root/
    └── logger.ts
```
