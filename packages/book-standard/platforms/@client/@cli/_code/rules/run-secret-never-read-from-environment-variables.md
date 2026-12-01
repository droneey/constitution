---
level: must
fact-type: process-receives-value
about:
  role: value
  concept: secret
with: []
tightens: secret-never-passed-as-a-process-argument
---

No **secret** a **run** takes reaches it by **environment variables**. It reaches the **run** by a **device file** only its **user** can read, by **standard input** or from the **protected store**. Exempt: a **secret** whose caller can use none of those ways.

## Why

Environment variables reach every process the run starts and the crash reports it writes, where a file, standard input or the protected store reaches only the code that reads it.

## Examples

```ts title="Avoid"
const apiToken = env.SHOP_API_TOKEN; // reaches every process the run starts
```

```ts title="Prefer"
const apiToken =
  values["token-stdin"] === true
    ? (await text(stdin)).trim()
    : await keychain.read({ service: "shop", account: "api-token" });
```
