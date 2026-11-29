---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: lockfile}
with: []
tightens: null
---

Every **lockfile** always matches its **manifests**.

## Why

A lockfile that drifts from its manifests installs versions nobody reviewed.

## Examples

```text title="Avoid"
change: add pdf-kit
  M manifest    + pdf-kit 2.3.1
                  (lockfile unchanged)
```

```text title="Prefer"
change: add pdf-kit
  M manifest    + pdf-kit 2.3.1
  M lockfile    + pdf-kit 2.3.1 and its 3 dependencies

$ install, refusing to change the lockfile
lockfile matches the manifests
```
