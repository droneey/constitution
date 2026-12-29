---
level: should
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: standard-library-extension
with: []
tightens: null
---

Every **extension of the standard library** is named with its **reason**.

## Why

A library a language's chapter counts as the standard library escapes every rule
that limits what code may import, so a reader who meets it among the standard library's names,
and a person who weighs adding another, needs the reason it was let in,
such as the extension of the standard its language's own maintainers ship.

## Examples

```md title="Avoid"
The standard library is extended by `std-extras` and `exact-decimal`.
```

```md title="Prefer"
The standard library is extended by `std-extras`, the extension of the standard the language's own
maintainers ship, and by `exact-decimal`, since the language ships no exact decimal arithmetic.
```
