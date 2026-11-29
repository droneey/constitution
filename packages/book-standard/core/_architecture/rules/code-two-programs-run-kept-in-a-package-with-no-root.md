---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: code}
with: []
tightens: null
---

All **code** two **programs** with roots of their own both run lives in a **package** with no root.

## Why

Code kept in one of the two programs' packages ties the other to that program's root and everything it assembles.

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
