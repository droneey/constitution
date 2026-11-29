---
level: must
fact-type: artefact-carries-mark
about: {role: mark, concept: release-tag}
with: []
tightens: null
---

Every **numbered release** is marked by a **release tag** that names its version, on the **version-control commit** it was built from.

## Why

A numbered release with no release tag on its version-control commit cannot be found in the repository history, so nobody can rebuild it, compare it with the next or bisect a regression back to it.

## Examples

```text title="Avoid"
main:  a1  b2  c3 (chore: Release 2.4.0)

tags:  none
```

```text title="Prefer"
main:  a1  b2  c3 (chore: Release 2.4.0)

tags:  v2.4.0 -> c3
```
