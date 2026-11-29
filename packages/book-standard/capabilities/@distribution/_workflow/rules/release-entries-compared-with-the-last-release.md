---
level: must
fact-type: release-compared-with-release
about: {role: release, concept: release-of-a-distributed-package}
with: []
tightens: null
---

Every **release of a distributed package** compares its **published entries**, and its commands and their options, with those of the last one. The comparison fails on every removal or change of meaning of one of them, but that of an entry an earlier **release of a distributed package** deprecated, naming this version or an earlier one as its removal version.

## Why

A break nobody noticed ships in a version its consumers trust not to break them, a minor under semantic versioning or one inside the deprecation period under calendar versioning, while a removal its deprecation announced is the step its consumers were told to expect.

## Examples

```text title="Avoid"
release price-kit 2.2.0, formatPrice removed
  1  build
  2  run the check
  3  publish
```

```text title="Prefer"
release price-kit 2.2.0, formatPrice removed
  1  build
  2  run the check
  3  compare entries, commands and
     options with 2.1.0: failed,
     formatPrice deprecated for 3.0.0
```
