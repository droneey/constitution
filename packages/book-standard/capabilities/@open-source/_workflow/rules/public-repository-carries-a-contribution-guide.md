---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: public-repository}
with: []
tightens: null
---

Every **public repository** that **accepts contributions** carries a contribution guide. It says how to set the project up, check a **change** and propose it.

## Why

A contributor who must guess the steps sends a change that fails review for reasons nobody wrote down.

## Examples

```text title="Avoid"
shop/
├── LICENSE
├── README.md          "Pull requests welcome!"
└── src/
```

```text title="Prefer"
shop/
├── CONTRIBUTING.md    set up, run the check,
│                      open a pull request
├── LICENSE
├── README.md
└── src/
```
