---
level: should
fact-type: test-code-proves-artefact
about: {role: proved, concept: component}
with: []
tightens: null
---

Every **component** with **stories** also has its **spec**, which no **story** replaces.

## Why

A story shows a state and proves no behaviour, so a component whose only proof is its stories ships a broken interaction that every story still shows.

It builds on `component-spec-proves-its-interaction`.

## Examples

```text title="Avoid"
src/libs/ui/components/
├── coupon-field.tsx
├── coupon-field.stories.tsx
└── index.ts
```

```text title="Prefer"
src/libs/ui/components/
├── __tests__/
│   └── coupon-field.test.tsx
├── coupon-field.tsx
├── coupon-field.stories.tsx
└── index.ts
```
