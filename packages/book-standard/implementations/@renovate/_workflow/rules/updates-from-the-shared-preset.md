---
level: should
fact-type: artefact-refers-to-artefact
about:
  role: referent
  concept: renovate-preset
with: []
tightens: null
---

Every **dependency** update arrives
as a Renovate **change request** under one shared **Renovate preset**.
Each range of a **package** never published has its floor raised to each **release** Renovate
adopts.

## Why

Updates by hand pile up, policies copied per repository drift,
and a stale floor claims support nobody ran — Renovate.

## Examples

```json title="Avoid"
{
  "extends": [
    "config:recommended"
  ],
  "minimumReleaseAge": "3 days",
  "packageRules": [
    {
      "matchFileNames": [
        "apps/**"
      ],
      "rangeStrategy": "replace"
    }
  ]
}
```

```json title="Prefer"
{
  "extends": [
    "github>droneey/renovate-config#v1.4.0"
  ],
  "packageRules": [
    {
      "matchFileNames": [
        "apps/**"
      ],
      "rangeStrategy": "bump"
    }
  ]
}
```
