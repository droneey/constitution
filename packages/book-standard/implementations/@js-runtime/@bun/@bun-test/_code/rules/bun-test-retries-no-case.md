---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: case}
with: []
tightens: null
---

No **run** of the **specs** retries a failed **case**. No **case** passes a `retry` option, no `bunfig` sets `retry` under `[test]`, and no script passes `--retry` to `bun test`.

## Why

A retried case passes on its second try and hides the race that failed the first, and Bun takes a retry from the case, from `bunfig` and from the command line alike.

## Examples

```ts title="Avoid"
test('should send the invoice when the order is paid', async () => {
  // Arrange
  const sendInvoice = createSendInvoice({ mailer: createMailerFake() });
  // Act
  const status = await sendInvoice(paidOrder);
  // Assert
  expect(status).toBe('sent');
}, { retry: 3 });
```

```ts title="Prefer"
test('should send the invoice when the order is paid', async () => {
  // Arrange
  const sendInvoice = createSendInvoice({ mailer: createMailerFake() });
  // Act
  const status = await sendInvoice(paidOrder);
  // Assert
  expect(status).toBe('sent');
});
```
