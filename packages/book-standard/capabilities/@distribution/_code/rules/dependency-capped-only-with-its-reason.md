---
level: should
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: dependency}
with: []
tightens: null
---

No **distributed package** caps a **dependency** without the cap's **reason** beside it. A cap is an upper bound on the **dependency**'s versions short of the next **release** its versioning marks as breaking, and its **reason** stands in a **comment** beside it or, where the **manifest**'s **format** takes none, in a **file** beside the **manifest**.

## Why

A cap is a decision that blocks every later release, its fixes included, so one with no reason is never lifted, since nobody can tell whether it still holds.

## Examples

```text title="Avoid"
manifest of price-kit
  dependencies
    date-kit   >=3.4.1 <3.6
```

```text title="Prefer"
manifest of price-kit
  dependencies
    # Why: 3.6.0 reads a bare date as UTC,
    # date-kit issue 812
    date-kit   >=3.4.1 <3.6
```
