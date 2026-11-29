---
level: must
fact-type: value-built-by-code
about: {role: value, concept: string}
with: []
tightens: null
---

No sentence of **copy** is built by joining **strings** in **code**.

## Why

Languages order words differently, so a sentence joined in code cannot be translated.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/queries/show-cart
let summary = translate(messages.youHave, locale) + " " + count + " " + translate(messages.itemsInYourCart, locale)
```

```pseudo title="Prefer"
# carts/presentation/bindings/queries/show-cart.messages
let cartSummary = "You have {count, plural, one {# item} other {# items}} in your cart."

# carts/presentation/bindings/queries/show-cart
let summary = translate(messages.cartSummary, locale, { count })
```
