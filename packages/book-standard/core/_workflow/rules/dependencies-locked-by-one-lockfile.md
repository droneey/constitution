---
level: must
fact-type: artefact-pinned-to-release
about:
  role: artefact
  concept: dependency
with: []
tightens: null
---

Where its ecosystem has a **lockfile**, every **language**'s **dependencies** are pinned by one. That **lockfile** is kept in the **repository** and always matches its **manifests**.

## Why

Dependencies no lockfile pins install whatever versions each install resolves, so two machines run different code from the same manifests.

## Examples

```text title="Avoid"
shop/
├── web/
│   ├── manifest
│   └── lockfile
└── worker/
    └── manifest    ranges only, nothing pins them
```

```text title="Prefer"
shop/
├── web/
│   ├── manifest
│   └── lockfile
└── worker/
    ├── manifest
    └── lockfile
```
