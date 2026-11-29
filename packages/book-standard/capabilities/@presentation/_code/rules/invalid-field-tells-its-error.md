---
level: must
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: field}
with: []
tightens: null
---

Every invalid **field** tells **assistive technology** that it is invalid and which **text** describes its **error**.

## Why

A person who cannot see the field's mark or the error text beside it hears the field announced as valid, and cannot find what to fix — WCAG 2.2, Error Identification.

## Examples

```pseudo title="Avoid"
component EmailField({ error })
  return Stack(
    TextField(label: "Email", name: "email", kind: Email),
    if error is not <absent> then ErrorText(text: error)
  )
```

```pseudo title="Prefer"
let EMAIL_ERROR_ID = "email-error"

component EmailField({ error })
  return Stack(
    TextField(
      label: "Email",
      name: "email",
      kind: Email,
      isInvalid: error is not <absent>,
      describedBy: EMAIL_ERROR_ID
    ),
    if error is not <absent> then ErrorText(id: EMAIL_ERROR_ID, text: error)
  )
```
