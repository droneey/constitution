---
level: must
fact-type: value-written-in-artefact
about: {role: artefact, concept: field}
with: [presentation]
tightens: null
---

Every **field** of its **user**'s own data declares its purpose by the `autocomplete` token HTML defines for it.

## Why

A field without its token leaves its user to type by hand what the browser already knows, and assistive technology cannot tell them what the field is for — WCAG 2.2, Identify Input Purpose.

It builds on `own-data-field-declares-its-purpose`.

## Examples

```html title="Avoid"
<label for="delivery-street">Street address</label>
<input id="delivery-street" name="street">

<label for="delivery-postal-code">Postal code</label>
<input id="delivery-postal-code" name="postal-code"> <!-- typed by hand every time -->
```

```html title="Prefer"
<label for="delivery-street">Street address</label>
<input id="delivery-street" name="street" autocomplete="shipping street-address">

<label for="delivery-postal-code">Postal code</label>
<input id="delivery-postal-code" name="postal-code" autocomplete="shipping postal-code">
```
