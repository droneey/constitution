---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referent, concept: folder}
with: []
tightens: null
---

The `aliases` of `components.json` point at the kit's **folders**.

## Why

Imports left as the generator wrote them break where the project's alias differs, and the shadcn CLI places each component it adds and rewrites its imports by the `aliases` of `components.json`, so a wrong alias there sends every next component out of the kit.

## Examples

```json title="Avoid"
{
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils"
  }
}
```

```json title="Prefer"
{
  "aliases": {
    "components": "@/libs/ui/components",
    "utils": "@/libs/ui/cn"
  }
}
```
