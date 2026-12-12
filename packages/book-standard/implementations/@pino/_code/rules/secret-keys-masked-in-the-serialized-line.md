---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: secret
with: []
tightens: telemetry-value-masked-by-its-key
---

Every **secret** is masked in the serialized line, by the instance's `hooks.streamWrite`,
which parses each line, masks it and writes it again.
`redact` never stands in for it, as it matches exact **paths**, with case,
and its wildcard spans one level.

## Why

Only the serialized line holds every part of a record
(its fields, a child's bindings and pino-http's request)
so a mask in `formatters.log`, which sees the fields alone,
leaves `req.headers.authorization` in the output.

## Examples

```ts title="Avoid"
export const logger = pino({
  redact: ['password', 'token', 'req.headers.authorization'],
});
```

```ts title="Prefer"
// src/root/logger.ts
import { maskLine } from '../libs/masking';

export const logger = pino({
  hooks: { streamWrite: maskLine },
});
```
