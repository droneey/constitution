---
level: must
fact-type: text-has-encoding
about: {role: text, concept: text}
with: []
tightens: null
---

All **text** is stored in the **repository history** with one line ending, whatever the **platform** of whoever commits it.

## Why

Mixed line endings fill diffs with lines nobody changed and break scripts on the other platform.

## Examples

```text title="Avoid"
invoices/totals   CRLF
invoices/tax      LF
```

```text title="Prefer"
stored line ending:  LF for every text file

invoices/totals   LF
invoices/tax      LF
```
