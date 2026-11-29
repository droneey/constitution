---
level: must
fact-type: artefact-imports-artefact
about: {role: imported, concept: class}
with: []
tightens: null
---

Every **class** that a decorated constructor, such as that of a **controller**, a **guard**, an **exception filter**, a **pipe** or an **interceptor**, names is imported as a **value**, never with `import type`.

## Why

The metadata of a class imported as a type is `Object`, which the injector cannot resolve, and the compiler reports nothing.

It builds on `type-only-import-written-as-import-type`.

## Examples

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
