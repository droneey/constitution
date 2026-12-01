---
level: must
fact-type: parse-parses-value
about:
  role: from
  concept: from-outside
with: []
tightens: outside-value-untyped-until-parsed
---

In a **typed file**, every **value from outside** the **program** is typed `unknown` until it is parsed. This holds for what the runtime's built-in parsers return typed `any` too, such as a response's `.json()`. The plain checks that narrow such a **value** include `typeof`, `in` and `Array.isArray`.

## Why

A value typed anything but `unknown` can be used before any check narrows it, so a shape the data never had reaches code that trusts it — parse, don't validate.

## Examples

```ts title="Avoid"
export const readPaymentWebhook = async (request: Request): Promise<PaymentWebhook> => {
  const webhook: PaymentWebhook = await request.json();
  return webhook;
};
```

```ts title="Prefer"
export const readPaymentWebhook = async (request: Request): Promise<PaymentWebhook> => {
  const body: unknown = await request.json();
  return paymentWebhookSchema.parse(body);
};
```
