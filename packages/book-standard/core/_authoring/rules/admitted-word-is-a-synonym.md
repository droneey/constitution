---
level: must
fact-type: term-defined-in-artefact
about: {role: term, concept: term}
with: []
tightens: null
---

Every admitted **word** of a **concept** is a synonym of its preferred **term**, never the **term** of a wider or a narrower **concept**.

## Why

An admitted word that names a wider or a narrower concept turns a rule written with it into a rule about another subject, binding more or fewer things than its author meant.

## Examples

```yaml title="Avoid"
- id: library
  preferred: library
  admitted: [package]       # a package is wider: a program is one too
```

```yaml title="Prefer"
- id: library
  preferred: library
  admitted: [library package]
```
