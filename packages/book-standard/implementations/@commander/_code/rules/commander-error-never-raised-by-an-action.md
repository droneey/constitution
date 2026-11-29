---
level: must
fact-type: function-fails-with-failure
about: {role: failure, concept: failure}
with: []
tightens: null
---

No action calls commander's `error()`. It throws the **program**'s own **failure**.

## Why

An `error()` raised by an action reaches the map as one of commander's, so a failure of the work ends with the usage code.

It builds on `exit-codes-from-one-map`.

## Examples

```ts title="Avoid"
.action(async (_options, command: Command) => {
  const { order } = parseRefundOptions(command.opts());
  const refunded = await refundOrder({ orderId: order });
  if (!refunded) {
    command.error(`Order ${order} is not paid`);
  }
});
```

```ts title="Prefer"
.action(async (_options, command: Command) => {
  const { order } = parseRefundOptions(command.opts());
  const refunded = await refundOrder({ orderId: order });
  if (!refunded) {
    throw new OrderNotPaidError(order);
  }
});
```
