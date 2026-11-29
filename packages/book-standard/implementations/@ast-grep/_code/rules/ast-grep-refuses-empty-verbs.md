---
level: must
fact-type: name-is-word
about: {role: name, concept: name}
with: [typescript]
tightens: name-never-an-empty-word
---

Every **function** of a **typed file** named only by an **empty verb** fails ast-grep's scan. A **function** or a **method** named only by one of the **empty verbs**, ${parameter.empty-verbs}, fails it; a proxy's **handler** passes, and another **name** an implemented **contract** imposes takes a **suppression** that says so.

## Why

A naming rule left to review is broken as soon as nobody reads for it, and a list of verbs is what a lint can hold of it; the lint sees a proxy's handler, and no other contract that imposes a name, which a suppression names instead.

## Examples

```ts title="Avoid"
export const handle = async (input: CancelOrderInput, context: CallContext): Promise<void> => {
  await orderRepository.save(cancel(await orderRepository.find(input.orderId, context)), context);
};
```

```ts title="Prefer"
export const cancelOrder = async (input: CancelOrderInput, context: CallContext): Promise<void> => {
  await orderRepository.save(cancel(await orderRepository.find(input.orderId, context)), context);
};
```
