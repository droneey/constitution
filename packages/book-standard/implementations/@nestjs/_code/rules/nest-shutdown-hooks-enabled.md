---
level: must
fact-type: code-runs-work
about: {role: runner, concept: program}
with: []
tightens: stopping-program-ends-its-work-in-flight
---

Every Nest **program** enables its shutdown hooks, by `app.enableShutdownHooks()`.

## Why

Nest runs no lifecycle hook on `SIGTERM` until shutdown hooks are enabled, so a stopped process leaves its pools and work in flight unclosed.

## Examples

```ts title="Avoid"
// src/main.ts
import { NestFactory } from '@nestjs/core';
import { RootModule } from './root';

const app = await NestFactory.create(RootModule);

await app.listen(config.port);
```

```ts title="Prefer"
// src/main.ts
import { NestFactory } from '@nestjs/core';
import { RootModule } from './root';

const app = await NestFactory.create(RootModule);

app.enableShutdownHooks();
await app.listen(config.port);
```
