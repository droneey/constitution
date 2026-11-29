---
level: should
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: commit-type}
with: []
tightens: null
---

The **commit type** of every **version-control commit** matches what its diff does.

## Why

The type tells a reader and the release automation what the change does, so a wrong type mislabels it in the repository history and in the version.

## Examples

```text title="Avoid"
refactor: Extract the tax calculation
  - total = net + net * 0.2
  + total = net + roundToCent(net * getTaxRate(country))
```

```text title="Prefer"
fix: Charge each country's tax rate
  - total = net + net * 0.2
  + total = net + roundToCent(net * getTaxRate(country))
```
