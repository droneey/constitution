---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: server}
with: []
tightens: null
---

Every **server** sizes itself to what its **host** grants it, never to the machine it runs on. Its heap, its threads, its workers and its pools fit the memory and the processors its **host** grants it.

## Why

A runtime that counts the machine's cores and memory takes more than its instance was given, and the host throttles it or kills it for memory it never had.

## Examples

```ts title="Avoid"
// src/root/reports.ts
export const createReportWorkers = (): WorkerPool =>
  createWorkerPool({ size: os.cpus().length });   // the machine's 64 cores, not the 2 granted
```

```ts title="Prefer"
// src/root/reports.ts
export const createReportWorkers = (grantedProcessors: number): WorkerPool =>
  createWorkerPool({ size: grantedProcessors });
```
