---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: distributed-package}
with: []
tightens: null
---

Every **distributed package** that bundles **code** of others ships the **licence** notices of that **code**.

## Why

Most licences allow redistribution only with their notice, so a bundle without it breaks the licence of every library inside.

## Examples

```text title="Avoid"
packed price-kit 2.1.0
├── dist/
│   └── index        bundles date-kit (MIT)
├── LICENSE
└── README.md
```

```text title="Prefer"
packed price-kit 2.1.0
├── dist/
│   └── index        bundles date-kit (MIT)
├── LICENSE
├── README.md
└── THIRD_PARTY_NOTICES   date-kit's MIT notice
```
