---
level: must
fact-type: release-replaced-by-release
about: {role: release, concept: version-of-a-distributed-package}
with: []
tightens: null
---

No **version of a distributed package** is replaced once published. Its number is never reused, even after it is withdrawn, and a fix ships as a new version.

## Why

A consumer who installed a version must get the same code every time, and a replaced one lets whoever publishes swap it under them.

## Examples

```text title="Avoid"
2.2.0   published, rounding bug
2.2.0   withdrawn, fixed, published again
```

```text title="Prefer"
2.2.0   published, rounding bug
2.2.0   deprecated: use 2.2.1
2.2.1   published with the fix
```
