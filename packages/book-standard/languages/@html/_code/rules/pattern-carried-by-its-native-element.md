---
level: must
fact-type: artefact-has-artefact
about: {role: counterpart, concept: element}
with: [presentation]
tightens: null
---

Wherever no **library** of accessible **component primitives** is active, every dialog, popover and disclosure is carried by HTML's own **element** for it. A dialog is a `<dialog>`, a popover takes the `popover` attribute, and a disclosure or an accordion's section is a `<details>`.

## Why

A dialog, a popover or a disclosure scripted by hand gets its focus, its keyboard or its announcement wrong, while each of these elements brings them from the browser.

It builds on `complex-pattern-built-on-accessible-primitives`.

## Examples

```html title="Avoid"
<button type="button" aria-expanded="false" aria-controls="return-policy">
  Return policy
</button>
<div id="return-policy" hidden>
  <p>Unused items can be returned within 30 days.</p>
</div>
<script type="module" src="/scripts/disclosure.js"></script> <!-- toggles it by hand -->
```

```html title="Prefer"
<details>
  <summary>Return policy</summary>
  <p>Unused items can be returned within 30 days.</p>
</details>
```
