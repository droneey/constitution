---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: control}
with: []
tightens: null
---

Every submit **control** keeps its focus while its **form** submits.

## Why

A control taken out of reach while busy drops focus to the page, and the person must find their place again.

## Examples

```pseudo title="Avoid"
SubmitButton(
  label: "Place order",
  busyLabel: "Placing order...",
  isBusy: form.isSubmitting,
  isDisabled: form.isSubmitting
)
```

```pseudo title="Prefer"
SubmitButton(
  label: "Place order",
  busyLabel: "Placing order...",
  isBusy: form.isSubmitting
)
```
