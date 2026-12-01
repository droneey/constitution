---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: group-folder
with: []
tightens: null
---

Every **group folder** holds only **packages** and is no **package** itself.

## Why

A group folder that holds a manifest or files of its own is a package nobody declared, which every package inside it may import by accident and no tool checks as one.

## Examples

```text title="Avoid"
packages/invoices/
├── manifest           the group is a package too
├── src/helpers
├── typescript/
└── python/
```

```text title="Prefer"
packages/invoices/
├── shared/
├── typescript/
└── python/
```
