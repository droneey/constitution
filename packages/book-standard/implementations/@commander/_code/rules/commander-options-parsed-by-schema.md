---
level: must
fact-type: parse-parses-value
about: {role: from, concept: from-outside}
with: []
tightens: outside-value-untyped-until-parsed
---

Every **value from outside** that a **subcommand** takes as its options and arguments is parsed by a **schema** before its **work** starts. `opts()` is never read as a typed **value**.

## Why

Commander types every option as whatever the command line held, so a cast over `opts()` is a promise the user's typing never made — parse, don't validate.

## Examples

```ts title="Avoid"
export const createRefundCommand = ({ refundOrder }: RefundDependencies): Command =>
  new Command('refund')
    .description('Refund a paid order')
    .requiredOption('-o, --order <id>', 'the order to refund')
    .action(async (_options, command: Command) => {
      const { order } = command.opts<{ order: OrderId }>();
      await refundOrder({ orderId: order });
    });
```

```ts title="Prefer"
export const createRefundCommand = ({ refundOrder }: RefundDependencies): Command =>
  new Command('refund')
    .description('Refund a paid order')
    .requiredOption('-o, --order <id>', 'the order to refund')
    .action(async (_options, command: Command) => {
      const { order } = parseRefundOptions(command.opts());
      await refundOrder({ orderId: order });
    });
```
