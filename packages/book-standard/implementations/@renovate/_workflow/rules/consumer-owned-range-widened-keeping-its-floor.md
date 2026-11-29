---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: consumer-owned-dependency}
with: [distribution]
tightens: null
---

Every range of a **consumer-owned dependency** that Renovate updates is widened to take the new **release**, its floor kept.

## Why

A raised floor drops support for the versions its consumers still run, so their next install of the package fails or splits their tooling in two. It builds on `consumer-owned-dependency-ranged-from-its-lowest-version`, which lies in another slice.

## Examples

```json title="Avoid"
{
  "packageRules": [
    {
      "matchFileNames": ["packages/client/package.json"],
      "matchDepTypes": ["peerDependencies"],
      "rangeStrategy": "bump"
    }
  ]
}
```

```json title="Prefer"
{
  "packageRules": [
    {
      "matchFileNames": ["packages/client/package.json"],
      "matchDepTypes": ["peerDependencies"],
      "rangeStrategy": "widen"
    }
  ]
}
```
