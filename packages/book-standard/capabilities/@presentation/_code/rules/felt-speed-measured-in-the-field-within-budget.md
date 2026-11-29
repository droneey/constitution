---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: interface}
with: []
tightens: null
---

The **interface**'s felt speed, the wait for its main content, the **answer** to the **person**'s input and the stillness of what it shows, stays within the project's budget, measured in the field at the 75th percentile of real uses.

## Why

A fast developer's machine hides the slow devices and networks people use, and the 75th percentile counts the slow quarter an average smooths away.

## Examples

```text title="Avoid"
Speed check, before release
  Measured on   the developer's laptop, office network
  Main content  0.9 s
  Input answer  40 ms
```

```text title="Prefer"
Felt speed, field data from real uses, 75th percentile
  Main content     2.1 s    budget 2.5 s
  Input answer     160 ms   budget 200 ms
  Layout shift     0.04     budget 0.1
```
