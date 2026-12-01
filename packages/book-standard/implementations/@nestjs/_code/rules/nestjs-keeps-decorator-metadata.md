---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: program
with: []
tightens: null
---

Every build of a Nest **program** keeps the legacy **decorator** metadata Nest's injector reads: `experimentalDecorators` and `emitDecoratorMetadata`, and swc's `legacyDecorator` and `decoratorMetadata`. Every **class** a decorated constructor names, such as that of a **controller**, a **guard**, an **exception filter**, a **pipe** or an **interceptor**, is imported as a **value**, never with `import type`.

## Why

The injector finds a provider by the type its constructor names, which only that metadata carries, and a type-only import erases it to `Object` — NestJS dependency injection.

## Examples

```json title="Avoid"
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "NodeNext",
    "strict": true
  }
}
```

```json title="Prefer"
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "NodeNext",
    "strict": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

```ts title="Avoid"
// src/presentation/bindings/session.guard.ts
import { Injectable } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';

@Injectable()
export class SessionGuard {
  constructor(private readonly reflector: Reflector) {}
}
```

```ts title="Prefer"
// src/presentation/bindings/session.guard.ts
import { Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class SessionGuard {
  constructor(private readonly reflector: Reflector) {}
}
```
