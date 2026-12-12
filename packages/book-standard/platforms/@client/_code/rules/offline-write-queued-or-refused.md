---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: occurrence
  concept: write
with:
- remote-data
tightens: null
---

Every **write** a **device program** takes while offline,
such as one it sends as a **remote-data write**, is queued or refused, never dropped silently.
It is queued durably and sent when the **network** returns, or refused at once with its **reason**.

## Why

A write the user believes made
and the program quietly lost is data lost without anyone knowing to make it again.

## Examples

```ts title="Avoid"
export const addToCart = async (line: CartLine, context: Context): Promise<void> => {
  if (!network.checkIsOnline()) {
    return; // the line is lost without a word
  }
  await cartApi.addLine(line, context);
};
```

```ts title="Prefer"
export const addToCart = async (line: CartLine, context: Context): Promise<void> => {
  if (!network.checkIsOnline()) {
    await outbox.enqueue(PendingWrite.AddCartLine, line, context);
    return;
  }
  await cartApi.addLine(line, context);
};
```
