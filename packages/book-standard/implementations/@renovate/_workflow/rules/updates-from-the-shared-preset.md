---
level: should
fact-type: artefact-refers-to-artefact
about: {role: referent, concept: renovate-preset}
with: []
tightens: null
---

Every **repository** takes its update policy from one shared **Renovate preset** its `renovate.json` extends, never from a copy of its own.

## Why

A policy copied into each repository drifts, so each updates by its own rules and a fix to the policy reaches none of the copies — a single source of truth.

## Examples

```json title="Avoid"
{
  "extends": ["config:recommended"],
  "minimumReleaseAge": "3 days",
  "packageRules": [{ "matchUpdateTypes": ["patch"], "automerge": true }]
}
```

```json title="Prefer"
{
  "extends": ["github>droneey/renovate-config#v1.4.0"]
}
```
