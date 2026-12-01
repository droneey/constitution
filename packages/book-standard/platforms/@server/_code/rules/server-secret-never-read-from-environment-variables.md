---
level: must
fact-type: process-receives-value
about:
  role: value
  concept: secret
with: []
tightens: secret-never-passed-as-a-process-argument
---

Every **secret** a **server** reads reaches it from its **host** by a way other than its **environment variables**. Such ways include a file its **host** mounts in memory and a **secret** **store** the **server** reads itself. Exempt: a **secret** whose **host** offers no other way.

## Why

Environment variables are copied into every child process, written into crash reports and diagnostic dumps and shown by the tools that inspect its host, while a file mounted in memory reaches only the code that opens it.

## Examples

```ts title="Avoid"
// src/root/secrets.ts
export const readPaymentsApiKey = (env: Env): string =>
  env.PAYMENTS_API_KEY;   // copied into every child process and crash report
```

```ts title="Prefer"
// src/root/secrets.ts
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const readPaymentsApiKey = async (secretsDirectory: string): Promise<string> =>
  (await readFile(join(secretsDirectory, "payments-api-key"), "utf8")).trim();
```
