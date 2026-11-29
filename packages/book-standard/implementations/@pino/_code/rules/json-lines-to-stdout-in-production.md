---
level: should
fact-type: diagnostic-written-in-format
about: {role: diagnostic, concept: log}
with: []
tightens: log-output-structured-in-production
---

Every **pino instance** in production writes its **log** as JSON lines to stdout, its default destination, with no `transport`.

## Why

A transport in production moves the writing to a worker thread that a collector reading stdout does not need, and pino-pretty's lines there are text the collector cannot parse.

## Examples

```ts title="Avoid"
export const logger = pino({
  hooks: { streamWrite: maskLine },
  transport: { target: 'pino/file', options: { destination: 1 } },
});
```

```ts title="Prefer"
export const logger = pino({
  hooks: { streamWrite: maskLine },
  ...(config.logFormat === 'pretty' && { transport: { target: 'pino-pretty' } }),
});
```
