---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: personal-data
with: []
tightens: null
---

All **personal data** stays out of every log, trace, metric, **error**, crash report, URL, build **artefact**, test data and **document** the project writes. A record is named there by an **identifier** that carries no **personal data**. Exempt: **personal data** in an **error** that reaches only the **person** the data is about; and, of the **personal data** an **audit record** holds, only the **identifier** and the **network** **address** its event needs.

## Why

Output is copied to places with weaker access than the data it came from, so personal data written there reaches people it was never meant for, and an audit record that holds more than who acted and from where becomes one more such copy.

## Examples

```pseudo title="Avoid"
logger.info("order placed", { email: customer.email, orderId: order.id })

redirect("/orders/thanks?email=" + customer.email)
```

```pseudo title="Prefer"
logger.info("order placed", { customerId: customer.id, orderId: order.id })

redirect("/orders/" + order.id + "/thanks")
```
