---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: server}
with: []
tightens: null
---

Every **server** that answers **requests** bounds the **requests** it holds, queued or under way. It refuses at once each **request** beyond that bound, with its protocol's **answer** for a busy **server**.

## Why

A burst queued without a bound waits past every caller's timeout, and the server spends its time on work nobody waits for any more — load shedding.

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
