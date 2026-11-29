---
level: must
fact-type: release-follows-artefact
about: {role: release, concept: version-of-a-distributed-package}
with: []
tightens: null
---

Every **version of a distributed package** follows the one versioning scheme its project declares: semantic versioning, or calendar versioning under a deprecation period. Under semantic versioning major is for a breaking change of an entry, minor for an addition and patch for a fix. Under calendar versioning the version opens with the date it is released, at least its year, and no entry is removed or changed in meaning before the period the project states has passed since the **release of a distributed package** that deprecated it. Under either, a pre-release carries its label after a hyphen, as `2.0.0-rc.1` or `2026.11.0-rc.1`. Exempt: a pre-release written in the form its ecosystem's version standard normalises it to, such as `2.0.0rc1`.

## Why

A consumer reads the version and the scheme behind it to decide whether an update is safe: semantic versioning names a break by its major, calendar versioning promises that no break comes before the stated period, and a version that keeps neither promise breaks them — Semantic Versioning, and Calendar Versioning.

## Examples

```text title="Avoid"
scheme   semantic versioning
2.1.0 -> 2.2.0   removes formatPrice
2.2.0 -> 2.3rc   pre-release
```

```text title="Prefer"
scheme   semantic versioning
2.1.0 -> 3.0.0         removes formatPrice
3.0.0 -> 3.1.0-rc.1    pre-release
```
