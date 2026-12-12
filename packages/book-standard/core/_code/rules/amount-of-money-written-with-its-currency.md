---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: amount-of-money
with: []
tightens: null
---

Every **amount of money** in **machine text** carries its ISO 4217 currency code beside it.
Exempt: an **amount of money** whose form an **outside format** fixes.

## Why

An amount written without its currency is read in whatever currency its reader assumes — ISO 4217.

## Examples

```text title="Avoid"
{ "invoiceId": "inv-7", "total": "120.00" }
```

```text title="Prefer"
{ "invoiceId": "inv-7", "total": { "amount": "120.00", "currency": "EUR" } }
```
