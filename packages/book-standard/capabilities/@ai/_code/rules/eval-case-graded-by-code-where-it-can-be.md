---
level: should
fact-type: eval-holds-eval-case
about: {role: case, concept: eval-case}
with: []
tightens: null
---

Every **eval case** that an exact check can decide is graded by **code**.

## Why

A grade an exact check could give, left to a language model or a person, varies from run to run and costs on every one.

## Examples

```pseudo title="Avoid"
evalCase "parcel marked delivered, porch empty"
  input: ticket("parcel says delivered, porch is empty")
  grader: modelGrader("judge-2025-06-01", "Is the queue shipping?")
```

```pseudo title="Prefer"
evalCase "parcel marked delivered, porch empty"
  input: ticket("parcel says delivered, porch is empty")
  grader: output => output.queue is "shipping"
```
