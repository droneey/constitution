---
level: must
fact-type: text-has-encoding
about:
  role: text
  concept: text
with: []
tightens: null
---

Every **text** in an **outside format** that fixes an **encoding** other than UTF-8 is decoded where it enters and encoded where it leaves.

## Why

Text carried inward in another encoding is read as UTF-8 by the first code that forgets it is not, so it is decoded once, where it enters, and encoded back only where it leaves.

## Examples

```pseudo title="Avoid"
# the bank fixes its statement file as Latin-1
let bytes = readBytes("statement.csv")
call importStatement(bytes)  # decoded deep inside
```

```pseudo title="Prefer"
# the bank fixes its statement file as Latin-1
let statement = decode(readBytes("statement.csv"), Encoding.Latin1)
call importStatement(statement)
```
