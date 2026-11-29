---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: catalogue-message}
with: []
tightens: null
---

Every plural or ordinal form is chosen inside its **catalogue message** by the **locale**'s CLDR rules, never by a condition in **code**. A test such as the count being one is such a condition.

## Why

Many languages have more than two plural forms, and code written for one language gets the others wrong — CLDR's plural rules.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/queries/show-cart
let label = count == 1
  ? translate(messages.oneItem, locale)
  : translate(messages.manyItems, locale, { count })
```

```pseudo title="Prefer"
# carts/presentation/bindings/queries/show-cart.messages
let itemCount = "{count, plural, one {# item} other {# items}}"

# carts/presentation/bindings/queries/show-cart
let label = translate(messages.itemCount, locale, { count })
```
