---
level: should
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: dependency}
with: []
tightens: null
---

Every **dependency** range of a **package** never published to a **registry** has its floor raised to each **release** Renovate adopts.

## Why

A floor left behind names versions the lockfile no longer installs, so a reader of the manifest takes for supported a release nobody has run the code against.

## Examples

```json title="Avoid"
{
  "packageRules": [{ "matchFileNames": ["apps/**"], "rangeStrategy": "replace" }]
}
```

```json title="Prefer"
{
  "packageRules": [{ "matchFileNames": ["apps/**"], "rangeStrategy": "bump" }]
}
```
