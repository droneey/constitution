---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: required-build-tool}
with: []
tightens: null
---

Every **build tool a package's manifest requires** is held to a range below the next **release** the **tool**'s own versioning marks incompatible.

## Why

A version no file pins is whatever each machine resolves, so the check reports differently from one machine to the next.

## Examples

```text title="Avoid"
manifest
  build requires: build-backend >= 61
```

```text title="Prefer"
manifest
  build requires: build-backend >= 61, < 62
```
