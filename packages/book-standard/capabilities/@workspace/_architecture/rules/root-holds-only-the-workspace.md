---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: code}
with: []
tightens: null
---

The **repository**'s root holds no **code** but the **declarations** of its **language workspaces** and the **configuration** of its **tools**.

## Why

A root with code of its own has something a package could import by accident, and something that leaks into a consumer.

## Examples

```text title="Avoid"
./
├── manifest
├── lint.json
├── src/money.ts         code at the root
├── apps/
└── packages/
```

```text title="Prefer"
./
├── manifest
├── lint.json
├── apps/
└── packages/
    └── money/src/money.ts
```
