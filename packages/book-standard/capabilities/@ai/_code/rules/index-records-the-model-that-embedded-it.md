---
level: must
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: embedding-index}
with: []
tightens: null
---

Every **index of embeddings** records the **language model** and the settings that built its vectors.

## Why

Vectors of two language models are not comparable, so an index that does not say which built it cannot be searched safely.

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
