---
level: should
fact-type: artefact-conveys-meaning
about:
  role: artefact
  concept: button
with: []
tightens: null
---

Every **button**'s label names its result, a verb and its object, never "Submit" or "OK". A **confirmation** of a **destructive action** names that action. A **button** that pays shows the amount it pays, and a switch or a checkbox is labelled by what it does when it is on, never by a negation. Exempt: "Cancel" and "Close", which serve a secondary action, and one label such as "Continue", which moves a flow to its **next step**.

## Why

A person reads the control to know what will happen, and a vague, negated or amountless label makes them guess — the platforms' writing guidelines.

## Examples

```pseudo title="Avoid"
Dialog(
  title: "Cancel your subscription?",
  actions: [
    Button(label: "Close", onPress: close),
    Button(label: "OK", onPress: cancelSubscription)
  ]
)
```

```pseudo title="Prefer"
Dialog(
  title: "Cancel your subscription?",
  actions: [
    Button(label: "Keep subscription", onPress: close),
    Button(label: "Cancel subscription", onPress: cancelSubscription)
  ]
)
```
