---
level: must
fact-type: process-receives-value
about:
  role: value
  concept: outside-input
with: []
tightens: null
---

No **outside input** that **code** hands a **program** it starts as an operand is read
as one of its options.
Each such input follows that **program**'s end-of-options marker, such as `--`;
where the **program** has none,
one that opens with its option prefix is refused or rewritten so that it does not,
as a **path** is by a leading `./`.

## Why

A started program reads an operand that opens with its option prefix as an option,
so an input written as an option, such as one that names a file to write or a command to run,
makes the program do what the input's writer chose — argument injection (CWE-88).

## Examples

```pseudo title="Avoid"
# fileName comes from the upload, such as "--output=/etc/passwd"
call runProgram("convert-invoice", [fileName])
```

```pseudo title="Prefer"
call runProgram("convert-invoice", ["--", fileName])
```
