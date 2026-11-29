---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: system-package}
with: []
tightens: null
---

Every `RUN` step that fetches a **system package** index removes it before the step ends.

## Why

A cached index is size the program never uses, and one removed in a later step still ships in the image's history.

## Examples

```dockerfile title="Avoid"
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      ca-certificates=20230311+deb12u1
# the index still ships in the layer above
RUN rm -rf /var/lib/apt/lists/*
```

```dockerfile title="Prefer"
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      ca-certificates=20230311+deb12u1 \
 && rm -rf /var/lib/apt/lists/*
```
