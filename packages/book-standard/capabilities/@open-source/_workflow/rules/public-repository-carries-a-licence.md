---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: public-repository}
with: []
tightens: null
---

Every **public repository** carries a **licence** **file** at its root.

## Why

Code without a licence can be read but not lawfully used.

## Examples

```text title="Avoid"
shop/
├── README.md        "MIT, see the website"
└── src/
```

```text title="Prefer"
shop/
├── LICENSE          MIT
├── README.md
└── src/
```
