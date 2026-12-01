---
level: must
fact-type: search-ranks-document
about:
  role: search
  concept: document-search
with:
- accounts
tightens: null
---

Every **search that finds documents for a language model** applies its caller's rights, such as an **account**'s, inside the search, before ranking. No **document** its caller may not read is ranked.

## Why

A document dropped only after ranking leaves the caller fewer answers than the documents they may read hold, and one left for the language model to withhold is one a question can undo.

## Examples

```pseudo title="Avoid"
function findPolicyDocuments(question, context)
  let hits = policyIndex.findNearest(question.vector, maxPolicyHits)

  return hits.filter(hit => hit.readerGroups.overlaps(context.actor.groups))
```

```pseudo title="Prefer"
function findPolicyDocuments(question, context)
  return policyIndex.findNearest(question.vector, maxPolicyHits, {
    filter: { readerGroups: anyOf(context.actor.groups) },
  })
```
