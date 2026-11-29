---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: dependency}
with: [distribution]
tightens: manifest-declares-dependencies-by-range
---

Every **dependency** a **consumer** installs with the **package** is declared with a caret range, such as `^2.3.0`, in the **manifest** it ships.

## Why

A narrower range conflicts with the range another package asks for, so each consumer installs a second copy; a caret takes every later release of the same major, or of the same minor below 1.0, which promises compatibility.

## Examples

```json title="Avoid"
{
  "dependencies": {
    "decimal.js": "10.4.3"
  }
}
```

```json title="Prefer"
{
  "dependencies": {
    "decimal.js": "^10.4.3"
  }
}
```
