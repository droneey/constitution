---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: public-repository}
with: []
tightens: null
---

Every **public repository** carries a **security policy** at its root.

## Why

A finder looks for the policy at the root before reporting, and one who finds no policy there reports in the open or not at all.

## Examples

```text title="Avoid"
shop/
├── docs/
│   └── wiki-security-notes.md
├── LICENSE
└── README.md
```

```text title="Prefer"
shop/
├── docs/
├── LICENSE
├── README.md
└── SECURITY.md
```
