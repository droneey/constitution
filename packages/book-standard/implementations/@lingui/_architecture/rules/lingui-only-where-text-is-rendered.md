---
level: must
fact-type: code-imports-dependency
about: {role: importer, concept: code}
with: [presentation]
tightens: layer-imports-dependencies-by-its-role
---

Lingui is imported only where **text** is rendered. Lingui and the message **catalogues** have their home in a **presentation**'s **screens**, **widgets** and **components**, in a **subcommand** that words its own help, in an **adapter** whose **port** takes codes and **values**, and in ${parameter.composition-root}/, which provides the **active locale**; no **use case**, other **binding unit**, other **adapter** or primitive of ${parameter.libs}/ imports them.

## Why

Copy worded in a use case or a library is fixed to one locale before the unit that shows or sends it can word it for its reader's, and a catalogue in the primitives puts one program's text into a library every program shares.

## Examples

```ts title="Avoid"
// src/features/orders/application/use-cases/commands/cancel-order.use-case.ts
import { i18n } from '@lingui/core';

export const createCancelOrder = ({ orders, notifier }: CancelOrderDependencies) =>
  async (input: CancelOrderInput, context: Context): Promise<void> => {
    const order = cancel(await orders.find(input.orderId, context));
    await orders.save(order, context);
    await notifier.send(order.customerId, i18n._(messages.orderCancelled), context);
  };
```

```ts title="Prefer"
// src/features/orders/application/use-cases/commands/cancel-order.use-case.ts
export const createCancelOrder = ({ orders, notifier }: CancelOrderDependencies) =>
  async (input: CancelOrderInput, context: Context): Promise<void> => {
    const order = cancel(await orders.find(input.orderId, context));
    await orders.save(order, context);
    await notifier.send(order.customerId, { code: 'order-cancelled', orderId: order.id }, context);
  };
```
