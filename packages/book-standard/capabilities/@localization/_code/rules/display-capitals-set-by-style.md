---
level: should
fact-type: text-written-in-case
about: {role: text, concept: catalogue-message}
with: [presentation]
tightens: null
---

Every capital of **text** that only a **screen**'s design asks for comes from its style, never from a **catalogue message** or from **code**.

## Why

Capitals typed into a catalogue message, or set by the code that shows it, reach every screen and every language that shows it, while a style sets them only where the design wants them, by each language's own rules.

It builds on `text-written-in-sentence-case`.

## Examples

```pseudo title="Avoid"
# messages/en
checkout.sectionTitle = "ORDER SUMMARY"

# checkout/order-summary
Heading(messages.checkout.sectionTitle)
```

```pseudo title="Prefer"
# messages/en
checkout.sectionTitle = "Order summary"

# checkout/order-summary
Heading(messages.checkout.sectionTitle, style: { letterCase: Upper })
```

## Language choice
