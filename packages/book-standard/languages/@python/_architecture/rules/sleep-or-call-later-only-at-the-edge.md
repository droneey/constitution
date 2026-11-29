---
level: must
fact-type: code-performs-effect
about: {role: effect, concept: effect}
with: []
tightens: effects-held-only-by-the-edge
---

Every timer is an **effect** started only at the **edge**, whether by `asyncio.sleep`, `loop.call_later`, `loop.call_at` or `threading.Timer`. Exempt: a **binding unit**'s timer that schedules its own **work**.

## Why

A timer reads the clock, so code that sets one outside the edge waits on time no spec can hand in.

## Examples

```py title="Avoid"
# src/shop/features/invoices/application/use_cases/commands/remind_unpaid_invoice_use_case.py
async def remind_unpaid_invoice(invoice: Invoice, mailer: MailerPort) -> None:
    await asyncio.sleep(timedelta(days=3).total_seconds())
    await mailer.send_reminder(invoice.id)
```

```py title="Prefer"
# src/shop/features/invoices/application/use_cases/commands/remind_unpaid_invoice_use_case.py
async def remind_unpaid_invoice(invoice: Invoice, reminders: RemindersPort) -> None:
    await reminders.schedule(invoice.id, after=timedelta(days=3))
```
