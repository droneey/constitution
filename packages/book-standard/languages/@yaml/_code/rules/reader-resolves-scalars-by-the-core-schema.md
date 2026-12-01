---
level: must
fact-type: parse-parses-value
about:
  role: from
  concept: scalar
with: []
tightens: null
---

Every YAML file and reader keeps to YAML 1.2's core schema. The **program**'s readers resolve by it. A **scalar** meant as **text** that any reader resolves otherwise is quoted. No **mapping** uses `<<`. No **string** holding a backslash is double-quoted. The **program**'s readers build every timestamp, an explicitly tagged `!!timestamp` included, as **text**. Exempt: a key or `<<` the **file**'s own reader defines.

## Why

YAML 1.1 readers turn `no`, `0755` and dates into other types, merge keys differ between readers, and a double-quoted `\b` becomes a control character — YAML 1.2.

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

```yaml title="Avoid"
warehouse:
  country: NO
  python: 3.10
  exportMode: 0755
  cutoff: 17:30
```

```yaml title="Prefer"
warehouse:
  country: "NO"
  python: "3.10"
  exportMode: "0755"
  cutoff: "17:30"
```
