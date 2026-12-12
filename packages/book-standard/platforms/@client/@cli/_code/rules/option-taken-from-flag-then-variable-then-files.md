---
level: must
fact-type: process-receives-value
about:
  role: value
  concept: environment-variable
with: []
tightens: null
---

Every option a **run** takes from several sources ranks its **flag** first,
then its **environment variable**, then its **configuration files**.
Those rank the project's first, then the **user**'s, then the system's **configuration file**.

## Why

Without one order a choice made for a session or a project is lost without a word — clig.dev.

## Examples

```ts title="Avoid"
const region =
  values.region ??
  projectConfig.region ?? // a file outranks the variable set for this session
  env.SHOP_REGION ??
  userConfig.region ??
  systemConfig.region;
```

```ts title="Prefer"
const region =
  values.region ??
  env.SHOP_REGION ??
  projectConfig.region ??
  userConfig.region ??
  systemConfig.region;
```
