---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: code
with: []
tightens: null
---

All **code** two **programs** with roots of their own both run lives in a **package** with no root.
All **code** run by **programs** of several products
that knows nothing of those products lives in a **library** of its own.

## Why

Code kept in one of the programs' packages ties the others to that program's root
and everything it assembles, and can import that program's product,
while code copied into each drifts between the copies.

## Examples

```text title="Avoid"
packages/
├── shop-api/
│   └── src/
│       ├── root/
│       └── features/pricing/
└── shop-worker/
    └── src/
        └── root/               imports shop-api's features/pricing
```

```text title="Prefer"
packages/
├── pricing/
│   └── src/
│       └── features/pricing/
├── shop-api/
│   └── src/root/               imports pricing
└── shop-worker/
    └── src/root/               imports pricing
```
