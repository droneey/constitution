---
level: should
fact-type: value-holds-value
about: {role: whole, concept: answer}
with: []
tightens: null
---

Every **answer** drawn from what a **search that finds documents for a language model** returned shows its **person** what it drew on.

## Why

An answer without its sources cannot be checked by the person who acts on it.

## Examples

```pseudo title="Avoid"
function answerQuestion(question, context)
  let documents = articles.search(question, context)
  let answer = assistant.answer(question, documents, context)

  return { text: answer.text }
```

```pseudo title="Prefer"
function answerQuestion(question, context)
  let documents = articles.search(question, context)
  let answer = assistant.answer(question, documents, context)
  let cited = documents.filter(document => answer.citedIds.contains(document.id))

  return {
    text: answer.text,
    sources: cited.map(document => { title: document.title, url: document.url }),
  }
```
