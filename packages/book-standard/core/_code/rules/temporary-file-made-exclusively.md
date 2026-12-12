---
level: must
fact-type: run-makes-resource
about:
  role: resource
  concept: temporary-file
with: []
tightens: null
---

When a **temporary file** or **folder** is made where other **users** or **runs** can write,
it is made exclusively, in one step that fails on a taken **name**.

## Why

A file opened at a name found free, not made there in one step,
is one another user or run makes in the moment between,
as a link to a file the program then overwrites — SEI CERT FIO21-C.

## Examples

```pseudo title="Avoid"
let path = buildTemporaryPath("invoices", ".csv")

if not files.exists(path) then
  let file = files.open(path, write: true, permissions: ownerOnly)
```

```pseudo title="Prefer"
let path = buildTemporaryPath("invoices", ".csv")
let file = files.create(path, failIfExists: true, permissions: ownerOnly)
```
