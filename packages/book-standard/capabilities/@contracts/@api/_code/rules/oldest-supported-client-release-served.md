---
level: should
fact-type: artefact-conveys-meaning
about:
  role: artefact
  concept: program
with: []
tightens: null
---

Every server tells the **programs** of its project that call it, whose release a **user** holds,
the oldest release it supports.
It tells them in an **answer** or in a field of its **API contract**.
Such **programs** include an installed app and a tab left open across releases.

## Why

A program that cannot learn the floor keeps calling with a release the server no longer reads,
and its user meets failures instead of the prompt to update.

## Examples

```text title="Avoid"
getAppConfig answer
{
  "features": { "giftCards": true }
}
```

```text title="Prefer"
getAppConfig answer
{
  "oldestSupportedRelease": "3.2.0",
  "features": { "giftCards": true }
}
```
