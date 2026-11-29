---
level: must
fact-type: process-receives-value
about: {role: value, concept: environment-variable}
with: []
tightens: null
---

Every option a **run** can take from several sources ranks its **flag** first and the system's **configuration file** last. Between them come its **environment variable**, then the project's **configuration file**, then the **user**'s.

## Why

Which of a flag, a variable and three files is the narrowest choice is not plain, so without one order a program ranks a file above the variable set for one session, or the user's file above the project's, and a choice made for that session or that project is lost without a word, while a script written against one program's order misreads the next's.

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
