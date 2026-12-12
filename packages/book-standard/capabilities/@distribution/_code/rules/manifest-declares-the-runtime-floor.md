---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: manifest
with: []
tightens: null
---

Every **distributed package**'s **manifest** declares its **runtime floor**.
That floor lies in the oldest **release line** its runtime's maintainers still support,
or a later one.
The **package** is checked on every **release line** it supports:
its floor's and each later line its runtime's maintainers still support,
up to the newest stable one.

## Why

A consumer on an older runtime learns at install, not at run time,
a floor below the supported window keeps the package where no security fix arrives,
and a package that claims a runtime it was never run on breaks its consumers there first.

## Examples

```text title="Avoid"
manifest of price-kit
  version     2.1.0
  entry       dist/index
```

```text title="Prefer"
manifest of price-kit
  version     2.1.0
  entry       dist/index
  runtime     >=22.0.0
```
