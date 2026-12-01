---
level: must
fact-type: run-makes-resource
about:
  role: resource
  concept: temporary-file
with: []
tightens: null
---

When a **temporary file** or **folder** is made where other **users** or **runs** can write, it takes a **name** none of them can predict.

## Why

A name another user can predict is taken first, by a link to a file the program then overwrites or by a file whose content it then trusts, and a name another run can predict is the one that run takes too, so the two write into one file — SEI CERT FIO21-C.

## Examples

```pseudo title="Avoid"
let path = joinPath(systemTemporaryFolder(), "invoices-" + processId() + ".csv")
```

```pseudo title="Prefer"
let path = joinPath(systemTemporaryFolder(),
  "invoices-" + cryptographicRandomHex(RANDOM_NAME_BYTES) + ".csv")
```
