---
level: must
fact-type: value-written-in-artefact
about: {role: artefact, concept: element}
with: [presentation]
tightens: null
---

Every **element**'s `tabindex` is `0` or `-1`, never a positive number.

## Why

A positive `tabindex` moves its element ahead of every other in the order of the keyboard, wherever it sits on the screen, and a keyboard user loses their place — WCAG 2.2, Focus Order.

It builds on `focus-order-follows-the-visual-order`.

## Examples

```html title="Avoid"
<form action="/checkout" method="post">
  <label for="delivery-email">Email</label>
  <input id="delivery-email" name="email" type="email" autocomplete="email">
  <label for="coupon-code">Coupon</label>
  <input id="coupon-code" name="coupon" tabindex="1"> <!-- reached before the email above it -->
  <button type="submit">Place order</button>
</form>
```

```html title="Prefer"
<form action="/checkout" method="post">
  <label for="delivery-email">Email</label>
  <input id="delivery-email" name="email" type="email" autocomplete="email">
  <label for="coupon-code">Coupon</label>
  <input id="coupon-code" name="coupon">
  <button type="submit">Place order</button>
</form>
```
