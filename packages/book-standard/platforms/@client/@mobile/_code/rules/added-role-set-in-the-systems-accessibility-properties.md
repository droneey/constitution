---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: control}
with: [presentation]
tightens: null
---

Every role and state the **app** adds to a **control** is set in the system's accessibility properties. Neither is shown only in the **control**'s look or worded only into its label.

## Why

The system's screen reader and switch access read a role or a state only from these properties, so one shown only in the look or worded into the label is lost or misread — WCAG 2.2, Name, Role, Value.

It builds on `wcag-aa-conformance`.

## Examples

```swift title="Avoid"
Button { select(.express) } label: {
    Text("Express").padding()
}
.background(isSelected ? Color.accentColor : .clear)
.accessibilityLabel(isSelected ? "Express, selected" : "Express")   // the state worded into the label
```

```swift title="Prefer"
Button { select(.express) } label: {
    Text("Express").padding()
}
.background(isSelected ? Color.accentColor : .clear)
.accessibilityAddTraits(isSelected ? .isSelected : [])
```
