---
level: should
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: documentation
with: []
tightens: null
---

Every **documentation** stands on a **declaration** a **package** publishes. Exempt: **documentation** that names an **expected failure** no **signature** can name, with its condition, and **documentation** in a **generated file**.

## Why

A package's caller reads its documentation in place of its code, while code inside it is read where it stands, so documentation inside it adds reading and drifts.

## Examples

```pseudo title="Avoid"
# invoices/domain/invoice-total
/**
 * Net of discounts, before tax; zero for an invoice with no lines.
 */
function computeNetTotal(lines)
  return sum(lines, line -> line.netAmount)
```

```pseudo title="Prefer"
# invoices/domain/invoice-total
function computeNetTotal(lines)
  return sum(lines, line -> line.netAmount)

# invoices/index
/**
 * Issues the invoice of a placed order, in the order's currency.
 * Fails with OrderNotPlacedError while the order is a draft.
 */
export function issueInvoice(order) -> Invoice | OrderNotPlacedError
```
