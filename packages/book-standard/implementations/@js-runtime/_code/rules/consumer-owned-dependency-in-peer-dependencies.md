---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: consumer-owned-dependency}
with: [distribution]
tightens: consumer-owned-dependency-declared-as-a-peer
---

Every **tool** a **package** configures for the **packages** that use it, and every **framework** it plugs into as a plugin, is a `peerDependencies` entry, whether or not it is a **consumer-owned dependency**.

## Why

A tool or a framework declared in `dependencies` installs a copy of its own beside the consumer's, so the package configures or plugs into a version the consumer never chose.

## Examples

```json title="Avoid"
{
  "name": "@shop/biome-config",
  "dependencies": {
    "@biomejs/biome": "^2.3.0"
  }
}
```

```json title="Prefer"
{
  "name": "@shop/biome-config",
  "peerDependencies": {
    "@biomejs/biome": "^2.3.0"
  }
}
```
