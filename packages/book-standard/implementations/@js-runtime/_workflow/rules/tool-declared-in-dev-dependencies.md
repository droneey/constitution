---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: tool}
with: []
tightens: null
---

Every **tool** the **registry** publishes is declared in `devDependencies`. It is an entry of `devDependencies` in `package.json`, never of `dependencies`. Exempt: a **tool** that is a **package** of the **repository** itself, linked from its working tree.

## Why

A tool declared outside `devDependencies` installs with the package into every consumer, who gets the repository's checks with the code it asked for.

## Examples

```json title="Avoid"
{
  "dependencies": {
    "@biomejs/biome": "2.3.8",
    "typescript": "5.9.3"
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
