---
level: must
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: tool-directive
with: []
tightens: null
---

Every ShellCheck directive, a **tool's directive**, has its **reason** in a **comment** of its own, after a second `#` or on the line above the directive. The **reason** is never written after the check codes inside the directive.

## Why

ShellCheck reads the words after the code as more of the directive and refuses it as a parse error, so a reason written there is dropped to make the directive work.

It builds on `suppression-states-its-reason`.

## Examples

```bash title="Avoid"
# shellcheck disable=SC2086 DOCKER_FLAGS holds several flags
docker run $DOCKER_FLAGS shop-api:base
```

```bash title="Prefer"
# shellcheck disable=SC2086 # Why: DOCKER_FLAGS holds several flags, each one word.
docker run $DOCKER_FLAGS shop-api:base
```
