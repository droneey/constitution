---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: field}
with: [presentation]
tightens: null
---

Every invalid **field** carries `aria-invalid` and an `aria-describedby` that points at its message.

## Why

A field marked wrong only by its look, its message merely placed nearby, is announced as valid, and its user never hears why it is wrong — WCAG 2.2, Error Identification.

It builds on `invalid-field-tells-its-error`.

## Examples

```html title="Avoid"
<label for="postal-code">Postal code</label>
<input id="postal-code" autocomplete="shipping postal-code"> <!-- announced as valid -->
<p>Enter a postal code of five digits.</p>
```

```html title="Prefer"
<label for="postal-code">Postal code</label>
<input
  id="postal-code"
  autocomplete="shipping postal-code"
  aria-invalid="true"
  aria-describedby="postal-code-error">
<p id="postal-code-error">Enter a postal code of five digits.</p>
```
