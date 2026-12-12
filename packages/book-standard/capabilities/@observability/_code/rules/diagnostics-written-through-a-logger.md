---
level: must
fact-type: code-calls-code
about:
  role: caller
  concept: code
with: []
tightens: null
---

Every **diagnostic** is a structured **log record**, written only through the **logging facade**.
That facade is the **language**'s standard logger wherever its ecosystem commonly uses it,
and no **code** writes to a console or a **standard stream** directly.
Every **log record**, the **libraries**' and the server's included,
passes the one **telemetry pipeline**.
Every **log record** is written by the one logger the **program** configures at its start,
or by a child of it, never by a second one.
Every **log record**'s message is a fixed phrase that names what happened,
never formatted with its **values**, which travel as fields beside it.
Exempt: the facade's own sink, a **standard stream** included;
the **output** of a **program** whose **output** is its **interface**;
and a protocol the **program** speaks over a stream.

## Why

Output written past the logger or the pipeline escapes the mask,
the trace id and the one format a collector parses,
so it lands where nobody looks and can leak what it prints —
structured logging and OpenTelemetry's log data model.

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
