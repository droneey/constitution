---
level: must
fact-type: code-lies-in-artefact
about: {role: code, concept: type}
with: []
tightens: type-has-one-home
---

Every **type** of a **library**'s **parameter** or result is taken from the **library**, never typed again. One the **library** exports is imported, and one it does not is derived by `Parameters` or `ReturnType` from the **function** that takes or returns it.

## Why

A library's type typed again goes on compiling when the library changes its own, and the mismatch shows only at run time.

## Examples

```ts title="Avoid"
// src/libs/http/create-http.ts
import ky from 'ky';
import type { KyInstance } from 'ky';

type HttpOptions = {
  prefixUrl: string;
  timeout: number;
  retry: number;
};

export const createHttp = (options: HttpOptions): KyInstance => ky.create(options);
```

```ts title="Prefer"
// src/libs/http/create-http.ts
import ky from 'ky';
import type { KyInstance, Options } from 'ky';

export const createHttp = (options: Options): KyInstance => ky.create(options);
```
