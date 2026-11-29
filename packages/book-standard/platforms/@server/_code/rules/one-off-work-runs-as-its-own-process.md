---
level: must
fact-type: code-runs-work
about: {role: work, concept: one-off-work}
with: []
tightens: null
---

All **one-off work** a **server** needs runs in a **one-off process**, never inside an **instance**'s start.

## Why

Every instance that starts would run it again, at the same time as its siblings, and a slow run holds back every restart.

## Examples

```ts title="Avoid"
// src/root/run-server.ts
export const runServer = async (config: Config): Promise<void> => {
  const parts = assembleServer(config);

  await backfillInvoiceTotals(parts.invoices);   // every instance runs it again at each start
  openListeners(parts);
};
```

```ts title="Prefer"
// src/root/run-server.ts
export const runServer = (config: Config): void => {
  openListeners(assembleServer(config));
};

// src/entrypoints/backfill-invoice-totals/main.ts
import { runBackfillInvoiceTotals } from "../../root";

process.exitCode = await runBackfillInvoiceTotals(process.env);
```
