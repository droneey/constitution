---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: file}
with: []
tightens: null
---

tombi keeps every TOML **file**'s keys and array items in the order they are written, never in a **schema**'s order.

## Why

A formatter that orders keys by a schema moves a key away from the comment above it, and one that sorts an array's items changes what an ordered list means.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/tombi.json
# tombi.toml
[format.rules]
line-width = 100
```

```toml title="Prefer"
#:schema https://json.schemastore.org/tombi.json
# tombi.toml
[format.rules]
line-width = 100

[schema.format.rules]
array-values-order.enabled = false
table-keys-order.enabled = false
```
