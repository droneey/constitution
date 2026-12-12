---
level: must
fact-type: change-adopts-release
about:
  role: release
  concept: release
with: []
tightens: null
---

Every **release** of a **dependency** that lacks the provenance
or signatures its earlier **releases** carried is rejected.

## Why

A hijacked release is published outside its project's own build,
so it lacks what that build attached,
and the missing provenance is the one sign a release with nothing to verify gives.

## Examples

```text title="Avoid"
$ install pdf-kit 2.4.0
pdf-kit 2.3.1  provenance verified
pdf-kit 2.4.0  no provenance
installed pdf-kit 2.4.0
```

```text title="Prefer"
$ install pdf-kit 2.4.0
pdf-kit 2.3.1  provenance verified
pdf-kit 2.4.0  no provenance
refused: 2.4.0 lacks the provenance 2.3.1 carried
```
