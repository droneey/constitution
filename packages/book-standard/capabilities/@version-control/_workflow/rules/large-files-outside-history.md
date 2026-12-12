---
level: should
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: file
with: []
tightens: null
---

Every binary **file** larger than `${parameter.large-file-megabytes}` MB lives outside the
**repository history**, which keeps only a reference to it.

## Why

A large file in the repository history is downloaded by every clone for ever,
even after it is deleted.

## Examples

```text title="Avoid"
history
  assets/catalogue-video.mp4    240 MB
```

```text title="Prefer"
history
  assets/catalogue-video.mp4    pointer to sha256:4e1f..., 132 B

large-file store
  sha256:4e1f...                240 MB
```
