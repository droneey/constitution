---
level: must
fact-type: code-calls-code
about: {role: caller, concept: code}
with: []
tightens: null
---

Every **diagnostic** logged goes only through the **logging facade**, and no **code** writes to a console or a **standard stream** directly. Exempt: the facade's own sink, a **standard stream** included; the **output** of a **program** whose **output** is its **interface**, such as a command-line **program**'s; and a protocol the **program** speaks over a stream.

## Why

Output written past the logger escapes the one place that decides where diagnostics go and what they may carry, so it lands where nobody looks, mixes into its user's output and can leak what it prints.

## Examples

```pseudo title="Avoid"
function chargeCard(payment)
  print("charging", payment.id)

  return payments.charge(payment)
```

```pseudo title="Prefer"
function chargeCard(payment)
  logger.info("charging", {
    paymentId: payment.id,
  })

  return payments.charge(payment)
```
