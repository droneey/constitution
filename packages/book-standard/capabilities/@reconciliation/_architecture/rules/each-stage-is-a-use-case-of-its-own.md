---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: use-case}
with: []
tightens: operation-has-a-use-case
---

Each **reconciliation stage** is a **use case** of its own, never joined with another in one.

## Why

Reconciliation stages joined in one use case are proven only together, and none can be run or changed alone.

## Examples

```text title="Avoid"
features/sites/application/use-cases/
└── commands/
    └── reconcile/
        └── reconcile.use-case
```

```text title="Prefer"
features/sites/application/use-cases/
├── queries/
│   ├── check-config/
│   ├── render-config/
│   └── plan-site/
└── commands/
    └── apply-plan/
```
