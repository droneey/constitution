---
level: must
fact-type: value-interpreted-under-ambient-value
about: {role: value, concept: machine-text}
with: []
tightens: machine-text-independent-of-the-locale
---

No **machine text** written for another **program** is formatted by a locale-aware **call**. It uses no `toLocaleString`, `toLocaleUpperCase`, `toLocaleLowerCase`, `localeCompare` or `Intl` **call**; a number is written by `String` or `toFixed`, an **instant** by `toString` of a `Temporal` **value**, or by `toISOString` of a `Date` an API hands over.

## Why

These calls read the locale of the process or the browser, so the same value is written differently on each machine.

## Examples

```ts title="Avoid"
// src/features/invoices/infrastructure/csv/invoice-export.adapter.ts
const formatCsvRow = (invoice: Invoice): string =>
  [invoice.number, invoice.total.amount.toLocaleString(), invoice.issuedOn.toLocaleString()].join(',');
```

```ts title="Prefer"
// src/features/invoices/infrastructure/csv/invoice-export.adapter.ts
const formatCsvRow = (invoice: Invoice): string =>
  [invoice.number, String(invoice.total.amount), invoice.issuedOn.toString()].join(',');
```
