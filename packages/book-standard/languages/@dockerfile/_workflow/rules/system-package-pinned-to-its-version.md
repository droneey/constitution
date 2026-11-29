---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: system-package}
with: []
tightens: null
---

Every **system package** an image installs is pinned to its version.

## Why

An unpinned package changes between two builds of the same source, so the image that ships is not the one that was tested.

## Examples

```dockerfile title="Avoid"
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      ca-certificates \
      fonts-dejavu-core \
 && rm -rf /var/lib/apt/lists/*
```

```dockerfile title="Prefer"
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      ca-certificates=20230311+deb12u1 \
      fonts-dejavu-core=2.37-6 \
 && rm -rf /var/lib/apt/lists/*
```
