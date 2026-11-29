---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: manifest}
with: [distribution]
tightens: manifest-declares-the-runtime-floor
---

The **runtime floor** is `engines` in the **manifest** `package.json`: each runtime the **package** supports, with a `>=` floor.

## Why

A floor stated anywhere else is read by no package manager, so a consumer on a runtime too old learns of it from a failure at run time instead of at install, where the package manager reads `engines`.

## Examples

```json title="Avoid"
{
  "name": "@shop/money",
  "description": "Money for the shop. Needs Node 20.11 or later."
}
```

```json title="Prefer"
{
  "name": "@shop/money",
  "description": "Money for the shop.",
  "engines": { "node": ">=20.11.0", "bun": ">=1.2.0" }
}
```
