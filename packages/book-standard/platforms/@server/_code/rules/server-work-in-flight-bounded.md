---
level: must
fact-type: artefact-has-measure
about:
  role: artefact
  concept: server
with: []
tightens: null
---

Every **server** that answers **requests** sheds load beyond a bound on the **requests** it holds.
It refuses each **request** beyond that bound at once,
with its protocol's **answer** for a busy **server**.
It sizes its heap, threads, workers and pools to what its **host** grants it, never to the machine.
All the connections its **instances** may open to a **store** it owns stay below what the **store**
accepts: the pool's size times the most **instances** its **host** runs, a release's overlap
included, plus its **one-off processes**.
Behind a proxy or a load balancer, it keeps idle connections open longer than the proxy does.

## Why

A burst queued without a bound waits past every caller's timeout.
A runtime that counts the machine's cores is throttled or killed,
a host that adds instances multiplies every pool past the store's limit,
and a proxy that reuses a connection the server just closed gets a reset — load shedding.

## Examples

```ts title="Avoid"
// src/features/reports/presentation/bindings/queries/monthly-report.ts
export const createMonthlyReportHandler = (parts: MonthlyReportParts): Handler => {
  const queue = new PQueue({ concurrency: parts.concurrency });   // queues every burst without a bound

  return (request) => queue.add(() => parts.renderReport(request));
};
```

```ts title="Prefer"
// src/features/reports/presentation/bindings/queries/monthly-report.ts
export const createMonthlyReportHandler = (parts: MonthlyReportParts): Handler => {
  const queue = new PQueue({ concurrency: parts.concurrency });

  return (request) =>
    queue.size >= parts.maxQueued
      ? Promise.resolve(new Response(null, { status: 503, headers: { "Retry-After": "1" } }))
      : queue.add(() => parts.renderReport(request));
};
```
