---
level: must
fact-type: release-follows-artefact
about:
  role: release
  concept: version-of-a-distributed-package
with: []
tightens: null
---

Every **version of a distributed package** follows its project's one declared versioning scheme: semantic versioning, or calendar versioning under a deprecation period. Under semantic versioning major is for a breaking change of an entry, minor for an addition and patch for a fix. Under calendar versioning the version opens with the date it is released, at least its year, and no entry is removed or changed in meaning before the period the project states has passed since the **release of a distributed package** that deprecated it. Under either, a pre-release carries its label after a hyphen, as `2.0.0-rc.1` or `2026.11.0-rc.1`. Every **release of a distributed package** compares its **published entries**, its commands and their options with those of the last one, failing on every removal or change of meaning but that of an entry an earlier release deprecated, naming this version or an earlier one as its removal version. A **change** that raises its **runtime floor** is released as a breaking one: as a major version under semantic versioning, and under calendar versioning only once the deprecation period has passed since a **release of a distributed package** that announced it. No **version of a distributed package** is replaced once published; its number is never reused, even after it is withdrawn, and a fix ships as a new version. Exempt: from the fourth sentence, a pre-release written in the form its ecosystem's version standard normalises it to, such as `2.0.0rc1`; from the sixth, a raise released otherwise where the **registry**'s resolver skips a **release** whose floor the **consumer**'s runtime misses.

## Why

A consumer reads the version and its scheme to decide whether an update is safe, so a break nobody noticed, or a floor raised in a release taken without reading, breaks the promise the scheme made — Semantic Versioning, and Calendar Versioning.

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
