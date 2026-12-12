---
level: must
fact-type: artefact-conveys-meaning
about:
  role: artefact
  concept: toast
with: []
tightens: null
---

No **toast** is the only place that shows an **error** or the only path to an action.

## Why

A toast vanishes, steals no focus and is missed by many,
so an error or an action that lives only in it is lost to them.

## Examples

```pseudo title="Avoid"
function onAddressSaveFailed()
  toast.show("Could not save the address", {
    action: { label: "Try again", onPress: saveAddress }   # the only retry, gone in seconds
  })
```

```pseudo title="Prefer"
function AddressForm({ saveState, onSave })
  return Form({ onSubmit: onSave }, [
    AddressFields(),
    saveState is Failed and Alert("Could not save the address. Check your connection and save again."),
    SubmitButton("Save address")
  ])
```
