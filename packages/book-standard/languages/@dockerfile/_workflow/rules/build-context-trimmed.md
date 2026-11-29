---
level: should
fact-type: artefact-lies-in-artefact
about: {role: container, concept: build-context}
with: []
tightens: null
---

Every **build context** leaves out the installed **dependencies** and the build output that no step of its build copies. Its **build context filter** keeps them out.

## Why

The context is sent whole to the builder, and every needless file slows each build.

## Examples

```text title="Avoid"
# .dockerignore
.git
.env
.env.*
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
