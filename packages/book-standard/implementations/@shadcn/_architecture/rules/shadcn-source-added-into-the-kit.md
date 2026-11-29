---
level: must
fact-type: code-lives-in-layer
about: {role: code, concept: shadcn-source}
with: []
tightens: null
---

All **shadcn source** is added into the UI kit as **source**, never imported from a **package**.

## Why

A component imported from a package sits outside the kit's homes, so a reader does not find it where every other component is, and a copy of it hides in a dependency.

It builds on `component-lives-where-its-knowledge-lives`.

## Examples

```tsx title="Avoid"
// src/presentation/screens/cart-screen/cart-screen.tsx
import { Button } from '@acme/shadcn-components';
```

```text title="Prefer"
src/libs/ui/
├── components/
│   ├── button.tsx
│   ├── dialog.tsx
│   └── index.ts
├── cn.ts
└── index.ts
```
