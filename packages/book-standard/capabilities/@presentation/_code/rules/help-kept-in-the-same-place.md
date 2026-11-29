---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: screen}
with: []
tightens: null
---

While help, such as contact details, a contact **form**, a self-help **page** or a chat, is offered on several **screens**, it sits in the same place on each, relative to the rest of the **screen**.

## Why

A person who needs help looks where they found it last, so help that moves is help they do not find — WCAG 2.2, Consistent Help.

## Examples

```pseudo title="Avoid"
# screens/cart-screen
Page({ header: Header([Logo(), HelpLink()]), footer: Footer() }, CartView())

# screens/checkout-screen
Page({ header: Header([Logo()]), footer: Footer([HelpLink()]) }, CheckoutView())   # help moved to the footer
```

```pseudo title="Prefer"
# layouts/shop-layout
function ShopLayout({ children })
  return Page({ header: Header([Logo(), HelpLink()]), footer: Footer() }, children)

# screens/cart-screen
ShopLayout(CartView())

# screens/checkout-screen
ShopLayout(CheckoutView())
```
