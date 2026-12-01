---
level: should
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: outside-input
with: []
tightens: null
---

All **outside input** the **person** has not saved survives a navigation away: the **screen** asks before discarding it, or keeps it as a draft to return to.

## Why

A tap on the wrong link otherwise throws away minutes of typing.

## Examples

```pseudo title="Avoid"
component ReviewForm({ form })
  return Form(
    onSubmit: form.submit,
    TextArea(label: "Your review", name: "review"),
    SubmitButton(label: "Post review")
  )
```

```pseudo title="Prefer"
component ReviewForm({ form })
  guardLeave(
    shouldAsk: form.hasUnsavedChanges,
    question: "Discard your unsaved review?"
  )

  return Form(
    onSubmit: form.submit,
    TextArea(label: "Your review", name: "review"),
    SubmitButton(label: "Post review")
  )
```
