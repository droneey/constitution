---
level: must
fact-type: value-written-in-artefact
about: {role: value, concept: string}
with: []
tightens: null
---

Every **string** written as data that holds a backslash, such as a regular expression or a **path** that uses backslashes, is written in its **format**'s **literal** form, while its **format** has one.

## Why

A form that reads escapes turns `\b`, `\t` and `\n` into control characters and refuses the others, so the string changes its meaning with no error and still looks the same.

## Examples

```text title="Avoid"
settings.toml
invoice-number = "\bINV-\d+\b"
tools-path = "C:\tools\new"
```

```text title="Prefer"
settings.toml
invoice-number = '\bINV-\d+\b'
tools-path = 'C:\tools\new'
```
