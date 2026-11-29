---
level: must
fact-type: artefact-copies-artefact
about: {role: original, concept: file}
with: []
tightens: null
---

No Dockerfile uses `ADD`. Local **files** and **folders** enter an image by `COPY`.

## Why

`ADD` also fetches addresses and unpacks archives, unseen, so a line that reads as a copy can bring into the image what nobody checked, while `COPY` does one visible thing.

## Examples

```dockerfile title="Avoid"
WORKDIR /app
ADD package.json package-lock.json ./
ADD src/ ./src/
```

```dockerfile title="Prefer"
WORKDIR /app
COPY package.json package-lock.json ./
COPY src/ ./src/
```
