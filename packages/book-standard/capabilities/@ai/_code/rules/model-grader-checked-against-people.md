---
level: should
fact-type: participant-checks-artefact
about: {role: checked, concept: language-model}
with: []
tightens: null
---

Every **language model** that is an **eval**'s grader is checked against people's grades of a sample of the same **eval cases**.

## Why

A language-model grader has biases of its own, and a score from one nobody calibrated measures the grader as much as the task.

## Examples

```pseudo title="Avoid"
let replyToneGrader = modelGrader("judge-2025-06-01", replyToneRubric)

let result = runEval(replyToneEval, { grader: replyToneGrader })
```

```pseudo title="Prefer"
let minGraderAgreement = 0.8
let replyToneGrader = modelGrader("judge-2025-06-01", replyToneRubric)
let agreement = measureAgreement(replyToneGrader, peopleGradedReplies)

if agreement < minGraderAgreement then
  throw new GraderDisagreesWithPeopleError(agreement)

let result = runEval(replyToneEval, { grader: replyToneGrader })
```
