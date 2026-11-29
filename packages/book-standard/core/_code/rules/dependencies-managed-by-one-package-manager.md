---
level: must
fact-type: package-manager-installs-package
about: {role: package-manager, concept: package-manager}
with: []
tightens: null
---

Every **language**'s **dependencies** are managed by one **package manager**.

## Why

Two package managers resolve differently, so the same manifests install different versions.

## Examples

```text title="Avoid"
shop/
├── manifest
├── lockfile of package manager A
├── lockfile of package manager B
└── src/
```

```text title="Prefer"
shop/
├── manifest
├── lockfile of package manager A
└── src/
```
