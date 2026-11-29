---
level: must
fact-type: code-runs-work
about: {role: runner, concept: message-consumer}
with: [messages]
tightens: null
---

Every **message consumer** of a **server** takes **messages** only while the **server** can serve. It follows the **server**'s **readiness check** where the **server** has one, subscribes to its **message channels** once the **server** can serve and pauses while it cannot, a paused **message consumer** counting as out of routing.

## Why

A message taken before the store is reached, or while it cannot be reached, fails for no fault of its own and returns as a redelivery that counts against its attempts.

## Examples

```ts title="Avoid"
// src/root/invoice-subscription.ts
export const startInvoiceSubscription = (subscription: InvoiceSubscription): void => {
  subscription.start();   // takes messages while the store is still out of reach
};
```

```ts title="Prefer"
// src/root/invoice-subscription.ts
export const startInvoiceSubscription = (subscription: InvoiceSubscription, readiness: Readiness): void => {
  readiness.onChange((isReady) => {
    if (!isReady) {
      subscription.pause();
    } else if (subscription.checkHasStarted()) {
      subscription.resume();
    } else {
      subscription.start();
    }
  });
};
```
