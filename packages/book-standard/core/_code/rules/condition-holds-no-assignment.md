---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: code}
with: []
tightens: null
---

No **code** assigns inside a condition. Exempt: a binding form the **language** made for testing the **value** it binds.

## Why

An assignment inside a condition reads as a comparison, so its reader misses the change it makes, and a comparison mistyped as one passes unseen — keep it simple.

## Examples

```pseudo title="Avoid"
if (line = readNextLine(reader)) then
  importLine(line)
```

```pseudo title="Prefer"
let line = readNextLine(reader)

if line is not <absent> then
  importLine(line)
```
