---
level: must
fact-type: value-written-in-artefact
about: {role: value, concept: secret}
with: []
tightens: null
---

Every **secret** a build uses reaches only the step that reads it, through a mount the builder offers for **secrets**. It never reaches the build through `ARG`, `ENV` or a copied file, and `RUN --mount=type=secret` is one such mount.

## Why

A build argument, a variable and a copied file stay in the image and its history, readable by whoever pulls it.

## Examples

```dockerfile title="Avoid"
WORKDIR /app
COPY package.json package-lock.json ./
ARG NPM_TOKEN
RUN echo "//registry.npmjs.org/:_authToken=${NPM_TOKEN}" > .npmrc \
 && npm ci \
 && rm .npmrc
```

```dockerfile title="Prefer"
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=secret,id=npmrc,target=/app/.npmrc \
    npm ci
```
