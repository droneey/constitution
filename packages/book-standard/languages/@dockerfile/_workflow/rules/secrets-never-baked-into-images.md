---
level: must
fact-type: value-written-in-artefact
about:
  role: value
  concept: secret
with: []
tightens: null
---

No **secret** reaches an image or its history.
Every **secret** a build uses reaches only the step that reads it,
through a mount the builder offers for **secrets**.
It never reaches the build through `ARG`, `ENV` or a copied file,
and `RUN --mount=type=secret` is one such mount.
Every **build context** leaves out the **files** of version control
and the environment-variable **files** kept for one machine, by its **build context filter**.

## Why

A build argument, a variable and a copied file stay in the image and its history,
and a step that copies the whole context, such as `COPY . .`,
puts an environment-variable file and the repository's history into the image,
so the secrets they hold are readable by whoever pulls it.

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

```text title="Avoid"
# .dockerignore
node_modules
dist
coverage
```

```text title="Prefer"
# .dockerignore
.git
.env
.env.*
node_modules
dist
coverage
```
