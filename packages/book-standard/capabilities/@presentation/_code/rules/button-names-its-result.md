---
level: should
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: button}
with: []
tightens: null
---

Every **button**'s label names its result, a verb and its object, never "Submit" or "OK". A **confirmation** of a **destructive action** names that action. Exempt: "Cancel" and "Close", which serve a secondary action, and one label such as "Continue", which moves a flow to its **next step**.

## Why

A person reads the button to know what will happen, and a vague label makes them guess.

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
