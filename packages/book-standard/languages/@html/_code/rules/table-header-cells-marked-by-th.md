---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: element}
with: [presentation]
tightens: null
---

Every header cell of a table is a `<th>` **element**.

## Why

A screen reader names each cell by the header cells of its row and its column, so in a table whose headers are plain cells its user hears a grid of unnamed values — WCAG 2.2, Info and Relationships.

It builds on `wcag-aa-conformance`.

## Examples

```html title="Avoid"
<table>
  <caption>Order 1042</caption>
  <tr>
    <td><strong>Item</strong></td> <!-- looks like a header, read as a cell -->
    <td><strong>Quantity</strong></td>
  </tr>
  <tr>
    <td>Notebook</td>
    <td>2</td>
  </tr>
</table>
```

```html title="Prefer"
<table>
  <caption>Order 1042</caption>
  <thead>
    <tr>
      <th scope="col">Item</th>
      <th scope="col">Quantity</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Notebook</td>
      <td>2</td>
    </tr>
  </tbody>
</table>
```
