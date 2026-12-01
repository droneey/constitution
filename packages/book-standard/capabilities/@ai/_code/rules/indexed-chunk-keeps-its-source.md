---
level: should
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: indexed-chunk
with: []
tightens: null
---

Every **indexed chunk** keeps the **identifier** and the version of the **document**, record or other content it came from.

## Why

A chunk with no source can be neither cited, corrected nor erased, so a change or an erasure of its document never reaches it.

## Examples

```pseudo title="Avoid"
function indexArticle(article, index)
  for chunk in splitIntoChunks(article.body)
    call index.add({
      text: chunk,
      vector: embedder.embed(chunk).vector,
    })
```

```pseudo title="Prefer"
function indexArticle(article, index)
  for chunk in splitIntoChunks(article.body)
    call index.add({
      text: chunk,
      vector: embedder.embed(chunk).vector,
      sourceId: article.id,
      sourceVersion: article.version,
    })
```
