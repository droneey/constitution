---
level: must
fact-type: code-compares-value
about: {role: value, concept: embedded-query}
with: []
tightens: null
---

Every **embedded query** built by another **language model** or other settings than its index records fails, never searching.

## Why

Vectors of two language models are not comparable, and a search across them returns plausible noise with no error.

## Examples

```pseudo title="Avoid"
function searchArticles(question, index)
  let query = embedder.embed(question)

  return index.findNearest(query.vector, maxArticleHits)
```

```pseudo title="Prefer"
function searchArticles(question, index)
  let query = embedder.embed(question)

  if query.embedding is not index.embedding then
    throw new EmbeddingMismatchError(query.embedding, index.embedding)

  return index.findNearest(query.vector, maxArticleHits)
```
