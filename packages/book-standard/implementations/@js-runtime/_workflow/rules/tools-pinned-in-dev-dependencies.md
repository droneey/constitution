---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: tool}
with: []
tightens: null
---

Every **tool** the **registry** publishes is pinned exactly. Its `devDependencies` entry of `package.json` names an exact version, with no range. Exempt: a **tool** that is a **package** of the **repository** itself, linked from its working tree.

## Why

A tool on a range moves with a lockfile update no change to the manifest shows, so the check reports differently with nothing in the diff.

It binds the tools a lockfile pins, which tool-pinned-exactly-by-the-repository leaves out, so it tightens no rule.

## Examples

```json title="Avoid"
{
  "devDependencies": {
    "@biomejs/biome": "^2.3.8",
    "typescript": "~5.9.3"
  }
}
```

```json title="Prefer"
{
  "devDependencies": {
    "@biomejs/biome": "2.3.8",
    "typescript": "5.9.3"
  }
}
```
