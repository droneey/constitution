---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: component-primitive
with: []
tightens: null
---

No **component primitive** holds **text** a **person** reads.
Such **text** arrives through its **props**.
Exempt: language-neutral glyphs, such as an ellipsis or a slash, and icons.

## Why

A component primitive with its own text cannot be translated or reworded by the program
that uses it.

## Examples

```pseudo title="Avoid"
# ui/search-field
component SearchField({ value, onChange })
  return TextField(
    label: "Search",
    kind: Search,
    value: value,
    onChange: onChange
  )
```

```pseudo title="Prefer"
# ui/search-field
component SearchField({ label, value, onChange })
  return TextField(
    label: label,
    kind: Search,
    value: value,
    onChange: onChange
  )
```
