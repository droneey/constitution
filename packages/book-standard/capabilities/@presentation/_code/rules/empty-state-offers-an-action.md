---
level: should
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: component}
with: []
tightens: null
---

Every **component**'s empty state names its situation and offers the action that changes it.

## Why

An empty state is a moment the person decides what to do next, and a blank area leaves them stuck.

## Examples

```pseudo title="Avoid"
EmptyState(title: "No data")
```

```pseudo title="Prefer"
EmptyState(
  title: "No invoices yet",
  description: "Invoices you send appear here.",
  action: Button(label: "Create invoice", onPress: openNewInvoice)
)
```
