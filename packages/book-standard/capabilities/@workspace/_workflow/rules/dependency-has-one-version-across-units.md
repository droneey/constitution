---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: dependency}
with: []
tightens: null
---

Every **dependency** has one version across the **repository**. Every **manifest** names it by that version or by one range shared across the **manifests**, which the **lockfile** resolves once. Exempt: the range a **package** others install declares for a **dependency** whose version its consumer chooses, such as the **tool** it configures or the host **framework** it plugs into.

## Why

Two versions of one dependency behave differently in two packages, and the difference is found in production.

## Examples

```text title="Avoid"
apps/shop-web/manifest    date-library: 3.6.0
apps/shop-api/manifest    date-library: 4.1.0
```

```text title="Prefer"
apps/shop-web/manifest    date-library: 4.1.0
apps/shop-api/manifest    date-library: 4.1.0
```
