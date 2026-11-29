---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: consumer-owned-dependency}
with: [distribution]
tightens: consumer-owned-dependency-ranged-from-its-lowest-version
---

Every `peerDependencies` range of a **consumer-owned dependency** opens at the lowest version the **package** supports. It is a caret range for each supported major, joined by `||`.

## Why

A range that opens above the oldest version the package supports refuses consumers it would serve, one that opens below it installs on versions it breaks, and a pinned version takes the choice of version from the consumer.

## Examples

```json title="Avoid"
{
  "peerDependencies": {
    "react": ">=16"
  }
}
```

```json title="Prefer"
{
  "peerDependencies": {
    "react": "^18.2.0 || ^19.0.0"
  }
}
```
