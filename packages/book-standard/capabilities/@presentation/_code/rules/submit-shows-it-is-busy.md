---
level: should
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: control}
with: []
tightens: null
---

Every submit **control** shows it is busy while its **form** submits, with a busy label.

## Why

A control that says nothing while its form submits looks ignored, so the person presses it again or leaves.

## Examples

```pseudo title="Avoid"
SubmitButton(label: "Place order")
```

```pseudo title="Prefer"
SubmitButton(
  label: "Place order",
  busyLabel: "Placing order...",
  isBusy: form.isSubmitting
)
```
