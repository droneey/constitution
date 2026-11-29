---
level: must
fact-type: artefact-justified-by-need
about: {role: artefact, concept: system-package}
with: []
tightens: null
---

Every `RUN` step that installs **system packages** installs only those the image uses, never the optional extras its package manager adds.

## Why

Every extra package is size and code to attack that the program never uses.

## Examples

```dockerfile title="Avoid"
RUN apt-get update \
 && apt-get install -y \
      ca-certificates=20230311+deb12u1 \
      fonts-dejavu-core=2.37-6 \
 && rm -rf /var/lib/apt/lists/*
```

```dockerfile title="Prefer"
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      ca-certificates=20230311+deb12u1 \
      fonts-dejavu-core=2.37-6 \
 && rm -rf /var/lib/apt/lists/*
```
