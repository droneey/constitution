---
level: should
fact-type: release-carries-artefact
about: {role: release, concept: release-of-a-distributed-package}
with: []
tightens: null
---

The notes of every **release of a distributed package** give each breaking change with its upgrade path. That **path** is the steps by which **consumers** adapt to the break.

## Why

A break without its upgrade path leaves every consumer to rediscover what changed and how to follow it.

## Examples

```text title="Avoid"
price-kit 3.0.0

Breaking
- formatPrice removed.
```

```text title="Prefer"
price-kit 3.0.0

Breaking
- formatPrice removed. Upgrade: replace
  formatPrice(cents) with
  formatMoney(money(cents, currency)).
```
