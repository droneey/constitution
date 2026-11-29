---
level: must
fact-type: failure-handled-by-code
about: {role: code, concept: code}
with: []
tightens: null
---

No **code** in a `catch` reads the **value** the `catch` receives before `instanceof` or the **error** **library**'s guard has recognised it.

## Why

Anything can be thrown, by the program's dependencies too, so a caught value read as an `Error` without a check fails a second time inside the handler meant for the first.

It builds on `catch-handles-only-what-it-recognises`.

## Examples

```ts title="Avoid"
try {
  await mailer.send(composeInvoiceMail(invoice), context);
} catch (error) {
  logger.warn({ invoiceId: invoice.id, reason: String(error) }, 'invoice not sent');
}
```

```ts title="Prefer"
try {
  await mailer.send(composeInvoiceMail(invoice), context);
} catch (error) {
  if (!(error instanceof MailerUnavailableError)) {
    throw error;
  }
  logger.warn({ invoiceId: invoice.id, reason: error.message }, 'invoice not sent');
}
```
