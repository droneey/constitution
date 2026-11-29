---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: renovate-preset}
with: []
tightens: null
---

Every **Renovate preset** `renovate.json` extends from a repository is named with the tag of the version it pins, as `github>owner/repository#v1.2.3`. It is never named by a **version-control branch** or by its **name** alone.

## Why

A Renovate preset at a branch runs whatever policy that branch holds on the day the bot reads it, so a change to it reaches every repository at once, unreviewed by any of them.

It builds on `download-pinned-to-its-version`.

## Examples

```json title="Avoid"
{
  "extends": ["github>droneey/renovate-config"]
}
```

```json title="Prefer"
{
  "extends": ["github>droneey/renovate-config#v1.4.0"]
}
```
