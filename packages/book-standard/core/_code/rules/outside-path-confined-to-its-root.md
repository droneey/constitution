---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: path
with: []
tightens: null
---

Every **path** built from **outside input** stays inside its root. While another writer can change the tree between a check and the use, the file is opened beneath the root by the **platform**'s confined open, or checked once opened; while none can, the **path** is used only once its real **path**, every link followed, is confirmed inside the root it is meant for.

## Why

A `..` or an absolute path in a name reaches any file the program may read or write — path traversal.

## Examples

```pseudo title="Avoid"
# name = "../../etc/passwd"
return readFile(
  join(invoicesRoot, name))
```

```pseudo title="Prefer"
let path = realPath(
  join(invoicesRoot, name))

if not checkIsInside(path, invoicesRoot)
  throw new PathOutsideRootError()

return readFile(path)
```
