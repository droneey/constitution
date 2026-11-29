---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: public-repository}
with: []
tightens: null
---

Every **public repository** that **accepts contributions** carries a code of conduct of an adopted standard, such as the Contributor Covenant.

## Why

Without stated rules a harassed contributor cannot point to what was broken, and leaves.

## Examples

```text title="Avoid"
shop/
├── CONTRIBUTING.md
├── LICENSE
├── README.md          "Be nice."
└── src/
```

```text title="Prefer"
shop/
├── CODE_OF_CONDUCT.md   Contributor Covenant 2.1
├── CONTRIBUTING.md
├── LICENSE
├── README.md
└── src/
```
