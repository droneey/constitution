---
level: must
fact-type: change-adopts-release
about: {role: release, concept: release}
with: []
tightens: new-release-adopted-after-a-cooldown
---

Every update Renovate proposes to a **release** waits out its `minimumReleaseAge`, set to the cooldown or longer. Exempt: a fix for a known **vulnerability**.

## Why

An update proposed the day its release appears brings in a release that may still be pulled as hijacked, and the package manager's own cooldown refuses its lockfile, so the change request waits red; Renovate's fixes for a known vulnerability skip the age by default.

## Examples

```json title="Avoid"
{
  "extends": ["config:recommended"]
}
```

```json title="Prefer"
{
  "extends": ["config:recommended"],
  "minimumReleaseAge": "3 days"
}
```
