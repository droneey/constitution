---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: public-repository
with: []
tightens: null
---

Every **public repository** that **accepts contributions** carries a code of conduct
that names a contact for reports.

## Why

A contributor who is harassed and finds no stated rules or contact has nowhere to turn, and leaves —
the OpenSSF Best Practices criteria.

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
├── CODE_OF_CONDUCT.md   reports to conduct@shop.example
├── CONTRIBUTING.md
├── LICENSE
├── README.md
└── src/
```
