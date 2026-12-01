---
level: must
fact-type: value-built-by-code
about:
  role: builder
  concept: composition-root
with: []
tightens: composition-root-assembles-the-program
---

The **composition root** assembles each kind of **process** a **server** runs with only the parts that kind uses. Such parts include its **adapters**, its pools and its **listeners**.

## Why

A process assembled with parts it never uses opens connections, takes memory and fails on dependencies its work never touches.

## Examples

```ts title="Avoid"
// src/root/run-invoice-worker.ts
export const runInvoiceWorker = async (config: Config): Promise<number> => {
  const parts = assembleEverything(config);   // opens the HTTP listener's pools and the search client too

  return consumeInvoiceRequests(parts.broker, parts.issueInvoice);
};
```

```ts title="Prefer"
// src/root/run-invoice-worker.ts
export const runInvoiceWorker = async (config: Config): Promise<number> => {
  const database = new Pool(config.database);
  const broker = await connectBroker(config.broker);
  const issueInvoice = createIssueInvoice({
    invoiceRepository: createInvoiceRepository(database),
  });

  return consumeInvoiceRequests(broker, issueInvoice);
};
```
