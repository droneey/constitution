---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: manifest}
with: []
tightens: null
---

Every **distributed package**'s **manifest** names its **licence** as an SPDX expression.

## Why

A consumer's licence check reads an SPDX expression exactly, and free text leaves it to guess — SPDX.

## Examples

```text title="Avoid"
manifest of price-kit
  version     2.1.0
  licence     MIT-style, see LICENSE
```

```text title="Prefer"
manifest of price-kit
  version     2.1.0
  licence     MIT OR Apache-2.0
```
