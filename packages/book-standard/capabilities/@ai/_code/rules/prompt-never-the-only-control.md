---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: model-prompt
with: []
tightens: null
---

No **prompt** is the only control of what the **program** enforces.
Who may see or do what, and what an **answer** never contains,
are enforced by **code** outside the **language model**,
which an instruction in the **prompt** adds to and never replaces.

## Why

A language model can be talked out of any instruction,
and a rule held only by the prompt fails the first time someone does so.

## Examples

```pseudo title="Avoid"
let supportInstructions = "Never show a customer another customer's order."

function answerOrderQuestion(question, context)
  let orders = orderQueries.search(question.text, context)

  return assistant.answer(supportInstructions, question, orders, context)
```

```pseudo title="Prefer"
let supportInstructions = "Never show a customer another customer's order."

function answerOrderQuestion(question, context)
  let orders = orderQueries.search(question.text, {
    customerId: context.actor.customerId,
  }, context)

  return assistant.answer(supportInstructions, question, orders, context)
```
