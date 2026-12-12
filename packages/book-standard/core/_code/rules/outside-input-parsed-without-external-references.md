---
level: must
fact-type: parse-parses-value
about:
  role: from
  concept: outside-input
with: []
tightens: null
---

Every parser of **outside input** resolves an external reference the input names, such as an entity,
a **document** type, an include or a remote reference, only from a list the **program** fixes.

## Why

A reference inside the input makes the parser read a file or call an address the sender chose,
on the program's behalf.

## Examples

```pseudo title="Avoid"
let invoice = parseXml(upload)
```

```pseudo title="Prefer"
let invoice = parseXml(upload,
  resolveEntities: false,
  loadDocumentType: false)
```
