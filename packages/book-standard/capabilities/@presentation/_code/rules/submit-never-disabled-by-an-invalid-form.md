---
level: should
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: control}
with: []
tightens: null
---

Every submit **control** pressed on an invalid **form** answers with the **form**'s **errors**, never by being disabled before it is pressed.

## Why

A disabled submit tells nobody what is missing, and a person left facing it cannot find which field holds them back.

## Examples

```pseudo title="Avoid"
component CheckoutForm({ form })
  return Form(
    onSubmit: form.submit,
    AddressFields(),
    SubmitButton(label: "Place order", isDisabled: not form.isValid)
  )
```

```pseudo title="Prefer"
component CheckoutForm({ form })
  return Form(
    onSubmit: form.submit,
    AddressFields(),
    SubmitButton(label: "Place order")
  )
```
