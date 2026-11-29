---
level: should
fact-type: code-lies-in-code
about: {role: part, concept: code}
with: []
tightens: null
---

Every rendering of a **value** for a **person**, such as its **text** in a **locale**, is held by the **code** that shows it to that **person**.

## Why

A type that renders itself for a person changes with every screen and locale that shows it, while the code that shows it already changes with them, so the change stays in one place.

## Examples

```pseudo title="Avoid"
type Money = { amount: Decimal, currency: Currency }
  function formatForDisplay(money, locale) -> Text
```

```pseudo title="Prefer"
# invoices/presentation/widgets/invoice-total.widget
function formatTotal(invoice, locale)
  return formatMoney(invoice.total, locale)
```
