---
level: must
fact-type: parse-parses-value
about: {role: from, concept: scalar}
with: []
tightens: null
---

Every YAML reader the **program** runs resolves unquoted **scalars** by YAML 1.2's core schema.

## Why

Under another schema a reader turns words into booleans, dates or base-60 numbers the writer meant as text, so the program reads a value nobody wrote; under the core schema only `true` and `false`, in lower, title or upper case, are booleans — YAML 1.2.

## Examples

```ts title="Avoid"
// src/libs/config/read-config.ts
import { parse } from 'yaml';

export const readConfig = (text: string): unknown => parse(text, { version: '1.1' });
```

```ts title="Prefer"
// src/libs/config/read-config.ts
import { parse } from 'yaml';

export const readConfig = (text: string): unknown => parse(text, { schema: 'core' });
```
