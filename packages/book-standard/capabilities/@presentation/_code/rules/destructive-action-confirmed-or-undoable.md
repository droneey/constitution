---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: destructive-action
with: []
tightens: null
---

Every **destructive action** can be undone,
or is confirmed by the **person** after they have reviewed what it will do.

## Why

A slip on such an action costs the person something they cannot get back.

## Examples

```pseudo title="Avoid"
Button(
  label: "Delete address",
  onPress: function() deleteAddress(address.id)
)
```

```pseudo title="Prefer"
ConfirmDialog(
  trigger: Button(label: "Delete address"),
  title: "Delete " + address.line1 + "?",
  description: "You cannot undo this.",
  confirmLabel: "Delete address",
  onConfirm: function() deleteAddress(address.id)
)
```
