---
level: must
fact-type: code-compares-value
about:
  role: value
  concept: answer
with: []
tightens: null
---

Every **answer** drawn from what a **search that finds documents for a language model** returned shows its **person** what it drew on. Every citation it shows is checked by the **program** against what that search returned for that **answer**.

## Why

An answer without its sources cannot be checked by the person who acts on it, and a citation the model invented sends them nowhere, or to a document that never said what the answer claims.

## Examples

```pseudo title="Avoid"
function answerQuestion(question, context)
  let documents = articles.search(question, context)
  let answer = assistant.answer(question, documents, context)

  return { text: answer.text, sources: answer.citations }
```

```pseudo title="Prefer"
function answerQuestion(question, context)
  let documents = articles.search(question, context)
  let answer = assistant.answer(question, documents, context)
  let retrievedIds = documents.map(document => document.id)
  let invented = answer.citations.filter(id => not retrievedIds.contains(id))

  if invented is not empty then
    throw new InventedCitationError(invented)

  return { text: answer.text, sources: answer.citations }
```
