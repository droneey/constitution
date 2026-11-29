---
level: must
fact-type: value-has-measure
about: {role: value, concept: model-prompt}
with: []
tightens: null
---

All context the **program** adds to a **prompt** is cut to a budget of model tokens the **program** counts. Such context includes the conversation and its **documents**.

## Why

A conversation and its documents grow with every turn, so context left uncut makes each call cost more than the last until it passes the language model's window and fails.

## Examples

```pseudo title="Avoid"
function buildSupportPrompt(conversation, documents)
  return {
    instructions: supportInstructions,
    history: conversation.turns,
    documents: documents,
  }
```

```pseudo title="Prefer"
let historyTokenBudget = 4000
let documentTokenBudget = 6000

function buildSupportPrompt(conversation, documents, tokenizer)
  return {
    instructions: supportInstructions,
    history: selectLatestWithin(conversation.turns, historyTokenBudget, tokenizer),
    documents: selectBestWithin(documents, documentTokenBudget, tokenizer),
  }
```
