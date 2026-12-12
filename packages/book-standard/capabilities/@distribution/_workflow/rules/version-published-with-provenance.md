---
level: must
fact-type: version-carries-artefact
about:
  role: version
  concept: version-of-a-distributed-package
with: []
tightens: null
---

Wherever the **registry** records provenance,
every **version of a distributed package** that a **run** publishes carries it.
The provenance names the **repository**, the commit and the **run** the version was built from.
Every **distributed package**'s **manifest** names the **repository** it is built from.

## Why

Without it a consumer cannot check that a version was built from the source it claims,
and one published from elsewhere passes for the real one.

## Examples

```text title="Avoid"
price-kit 2.2.0 on the registry
  provenance   none
```

```text title="Prefer"
price-kit 2.2.0 on the registry
  provenance   repository code.example/shop/price-kit
               commit     3f9c2ab
               run        release 418
```
