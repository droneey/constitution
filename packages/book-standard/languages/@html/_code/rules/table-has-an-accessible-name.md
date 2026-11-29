---
level: must
fact-type: artefact-has-artefact
about: {role: counterpart, concept: accessible-name}
with: [presentation]
tightens: null
---

Every table has an **accessible name**, such as its `<caption>` or `aria-labelledby` pointing at the **heading** that titles it.

## Why

A screen reader announces a table by its name, so its user learns what a table without one holds only by reading its cells.

## Examples

```html title="Avoid"
<h2>Unpaid invoices</h2>
<table> <!-- announced as just "table" -->
  <thead>
    <tr>
      <th scope="col">Invoice</th>
      <th scope="col">Due</th>
    </tr>
  </thead>
</table>
```

```html title="Prefer"
<h2 id="unpaid-invoices-title">Unpaid invoices</h2>
<table aria-labelledby="unpaid-invoices-title">
  <thead>
    <tr>
      <th scope="col">Invoice</th>
      <th scope="col">Due</th>
    </tr>
  </thead>
</table>
```
