---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: marker
with: []
tightens: null
---

Every **marker** lies in the **chapter**, or in **core**, whose syntax,
**files** or **events** its pattern reads, whatever **concept** it marks.

## Why

A marker filed with the general concept it marks names there a more specific chapter's syntax
or files, and binds every project of the general chapter to a stack it may lack,
while in the chapter whose syntax it reads it is active exactly where that syntax can occur,
and knowledge flows up.

## Examples

```yaml title="Avoid"
# capabilities/@presentation/markers.yaml
- id: component.jsx
  concept: component
  engine: ast-grep
  host: typed-file
```

```yaml title="Prefer"
# implementations/@react/markers.yaml
- id: component.react
  concept: component
  engine: ast-grep
  host: typed-file
```
