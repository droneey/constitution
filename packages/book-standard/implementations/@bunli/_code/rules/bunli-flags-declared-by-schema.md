---
level: must
fact-type: parse-parses-value
about: {role: from, concept: flag}
with: []
tightens: outside-value-untyped-until-parsed
---

Every **flag** is declared by a **schema**. It is `option(schema, { short, description })`, its **schema** a standard **schema**, and the **handler** receives the parsed **flags**.

## Why

A flag read raw reaches the handler as whatever the user typed, under a type the input never promised, while a flag declared by its schema is checked once, before the handler runs — parse, don't validate.

## Examples

```ts title="Avoid"
export const createRefundCommand = ({ refundOrder, lastResort }: RefundDependencies) =>
  defineCommand({
    name: 'refund',
    description: 'Refund a paid order',
    handler: ({ positional }) =>
      lastResort.run(() => refundOrder({ orderId: positional[0] as OrderId })),
  });
```

```ts title="Prefer"
export const createRefundCommand = ({ refundOrder, lastResort }: RefundDependencies) =>
  defineCommand({
    name: 'refund',
    description: 'Refund a paid order',
    options: {
      order: option(orderIdSchema, { short: 'o', description: 'The order to refund' }),
    },
    handler: ({ flags }) => lastResort.run(() => refundOrder({ orderId: flags.order })),
  });
```
