---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: holder
  concept: embedding-index
with: []
tightens: null
---

Every **index of embeddings** records the **language model** and the settings
that built its vectors.
Every **embedded query** built by another **language model** or other settings fails,
never searching.

## Why

Vectors of two language models are not comparable,
and a search across them returns plausible noise with no error.

## Examples

```pseudo title="Avoid"
let articleIndex = createIndex({
  name: "help-articles",
})
```

```pseudo title="Prefer"
let articleIndex = createIndex({
  name: "help-articles",
  embedding: {
    model: "embed-2025-03-01",
    dimensions: 1024,
    normalized: true,
  },
})
```
