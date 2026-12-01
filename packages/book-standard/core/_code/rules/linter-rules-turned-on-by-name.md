---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referent
  concept: lint-rule
with: []
tightens: null
---

Every **lint rule** of a **linter** is turned on by its **name**, its family or its code. A switch that turns on every **lint rule** a **linter** has is never used.

## Why

A switch for every rule turns on each rule a new release adds, so an update fails the check with rules nobody chose, some of which contradict others.

## Examples

```text title="Avoid"
lint.json
{
  "rules": { "all": true }
}
```

```text title="Prefer"
lint.json
{
  "rules": {
    "max-depth": "error",
    "unused-variable": "error",
    "unchecked-type": "error"
  }
}
```
