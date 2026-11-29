---
level: must
fact-type: code-releases-resource
about: {role: resource, concept: resource}
with: []
tightens: stateful-resource-released-by-the-programs-stop
---

The **stop path** closes a **server**'s **listeners** and consumers of messages first. It closes every other part after them, in the reverse of the order the **composition root** built them.

## Why

A part closed under work still running turns a clean stop into failures, and work still taken while the parts it uses close fails at once.

## Examples

```ts title="Avoid"
// src/root/stop-server.ts
export const stopServer = async (parts: ServerParts): Promise<void> => {
  await parts.database.end();   // requests still running lose their store
  await parts.broker.close();
  await closeListener(parts.listener);
  await parts.invoiceConsumer.disconnect();
};
```

```ts title="Prefer"
// src/root/stop-server.ts
export const stopServer = async (parts: ServerParts): Promise<void> => {
  await closeListener(parts.listener);
  await parts.invoiceConsumer.disconnect();
  await parts.broker.close();
  await parts.database.end();
};
```
