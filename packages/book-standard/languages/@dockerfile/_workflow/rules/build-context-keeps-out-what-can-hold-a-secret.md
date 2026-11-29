---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: build-context}
with: []
tightens: null
---

Every **build context** leaves out the **files** of version control and the environment-variable **files** kept for one machine. Its **build context filter** keeps them out.

## Why

A step that copies the whole context, such as `COPY . .`, puts an environment-variable file and the repository's history into the image, and the secrets they hold are readable by whoever pulls it.

## Examples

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
