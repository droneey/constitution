---
level: must
fact-type: diagnostic-written-through-artefact
about: {role: diagnostic, concept: log-record}
with: [http]
tightens: log-record-passes-one-pipeline
---

Every pino-http logger, through which the **log records** of **HTTP requests** pass, takes the **program**'s **pino instance** as `logger`.

## Why

Pino-http given no `logger` builds an instance of its own, which writes the caller's `authorization` header unmasked.

## Examples

```ts title="Avoid"
import pinoHttp from 'pino-http';

server.use(pinoHttp());
```

```ts title="Prefer"
import pinoHttp from 'pino-http';
import { logger } from './logger';

server.use(pinoHttp({ logger }));
```
