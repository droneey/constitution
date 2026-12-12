---
level: must
fact-type: artefact-has-concern
about:
  role: artefact
  concept: standard-library-extension
with: []
tightens: null
---

No **extension of the standard library** is a **library**
that ties the **code** importing it to an **outside system**, such as a parser of a **format**,
a validator of **schemas** or a vendor's **client**.

## Why

What the standard library holds may be imported anywhere, the domain layer and the kernel included,
so a parser, a validator of schemas or a vendor's client counted in it would carry an outside format
or an outside system into the code that must know neither.

## Examples

```md title="Avoid"
The standard library is extended by `std-extras`, `schema-check` and `payments-client`.
```

```md title="Prefer"
The standard library is extended by `std-extras`, the extension of the standard the language's own
maintainers ship. `schema-check` and `payments-client` stay dependencies, imported by the adapters that need them.
```
