---
level: must
fact-type: artefact-has-artefact
about: {role: counterpart, concept: element}
with: [presentation]
tightens: null
---

Every action, move, list and table takes HTML's own **element** for it. Such an **element** is the one HTML gives that structure, such as a `<button>` for an action, an `<a>` with a real `href` for a move, a `<ul>`, an `<ol>` or a `<dl>` for a list and a `<table>` for a table.

## Why

A generic element with a role added announces what it does not keep (no keyboard, no focus, no behaviour), while a native element brings all three — the first rule of ARIA use.

It builds on `native-semantics-first`.

## Examples

```html title="Avoid"
<div role="button" tabindex="0">Add to cart</div> <!-- no Enter, no Space -->
<span role="link" data-href="/cart">View cart</span>
```

```html title="Prefer"
<button type="button">Add to cart</button>
<a href="/cart">View cart</a>
```
