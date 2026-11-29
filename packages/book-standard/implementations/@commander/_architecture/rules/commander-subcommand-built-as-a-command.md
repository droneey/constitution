---
level: must
fact-type: function-returns-value
about: {role: function, concept: factory}
with: []
tightens: null
---

Every **subcommand**'s **factory** returns a `Command` with its description, options and action.

## Why

A subcommand whose options or action are added outside its factory is built in two places, so its file no longer shows what it takes and what it does.

It builds on `subcommand-built-by-a-factory-the-root-calls`.

## Examples

```ts title="Avoid"
// src/root/program.ts
program
  .addCommand(createRefundCommand(dependencies).copyInheritedSettings(program))
  .commands.at(-1)
  ?.requiredOption('-o, --order <id>', 'the order to refund');
```

```ts title="Prefer"
// src/features/orders/presentation/bindings/commands/refund-order.ts
export const createRefundCommand = ({ refundOrder }: RefundDependencies): Command =>
  new Command('refund')
    .description('Refund a paid order')
    .requiredOption('-o, --order <id>', 'the order to refund')
    .action(async (_options, command: Command) => {
      const { order } = parseRefundOptions(command.opts());
      await refundOrder({ orderId: order });
    });
```
