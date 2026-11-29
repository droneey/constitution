---
level: must
fact-type: failure-handled-by-code
about: {role: failure, concept: failure}
with: []
tightens: failure-at-the-last-resort-turned-into-what-the-user-sees
---

No **failure** escapes a **handler** to bunli. Every **handler** runs its **work** through the command line's one **handler of last resort**, which ends each **failure** with the code the **exit** map gives it.

## Why

Bunli answers a failure that escapes a handler with its own message and the exit `1`, whatever failed, an internal error included, so neither the user nor a script that calls the program can tell what happened.

## Examples

```ts title="Avoid"
// src/features/orders/presentation/bindings/commands/cancel-order.ts
export const createCancelOrderCommand = ({ cancelOrder }: CancelOrderDependencies) =>
  defineCommand({
    name: 'cancel',
    description: 'Cancel an order',
    options: { order: option(orderIdSchema, { short: 'o', description: 'The order to cancel' }) },
    handler: async ({ flags }) => {
      await cancelOrder({ orderId: flags.order });
    },
  });
```

```ts title="Prefer"
// src/features/orders/presentation/bindings/commands/cancel-order.ts
export const createCancelOrderCommand = ({ cancelOrder, lastResort }: CancelOrderDependencies) =>
  defineCommand({
    name: 'cancel',
    description: 'Cancel an order',
    options: { order: option(orderIdSchema, { short: 'o', description: 'The order to cancel' }) },
    handler: ({ flags }) => lastResort.run(() => cancelOrder({ orderId: flags.order })),
  });
```
