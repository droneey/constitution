---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: declaration-cache}
with: [workspace]
tightens: null
---

Every **tool** but the **compiler** leaves the **declaration cache** tsc-cache.${parameter.generated-file-folder}/ out, such as that of each **package** of a **language workspace**.

## Why

Declarations left in the tree are read by the other tools as source, and their findings on them point at code nobody wrote.

## Examples

```json title="Avoid"
{
  "files": {
    "includes": ["**"]
  }
}
```

```json title="Prefer"
{
  "files": {
    "includes": ["**", "!**/tsc-cache.gen"]
  }
}
```
