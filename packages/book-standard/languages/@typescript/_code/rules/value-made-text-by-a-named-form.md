---
level: must
fact-type: value-written-in-format
about: {role: value, concept: value}
with: []
tightens: null
---

Every **value** becomes **text** through a form that names it. The form is a formatter, `String` of a primitive or a template of **strings**, never `+` with a **value** that is not a **string**, nor an object's default `toString`.

## Why

An object joined to a string prints `[object Object]`, and a number joined to a string is printed in no locale's form.

## Examples

```ts title="Avoid"
export const Invoice = {
  formatReference: (invoice: Invoice): string => 'INV-' + invoice.year + '-' + invoice.sequence,
};
```

```ts title="Prefer"
export const Invoice = {
  formatReference: (invoice: Invoice): string => `INV-${String(invoice.year)}-${String(invoice.sequence)}`,
};
```
