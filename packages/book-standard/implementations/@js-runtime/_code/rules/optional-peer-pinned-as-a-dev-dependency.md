---
level: should
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: package}
with: [distribution]
tightens: null
---

Every optional peer of a **package**, whether or not it is a **distributed package**, is also a `devDependencies` entry, at the exact version the **package**'s **specs** run on.

## Why

No package manager installs an optional peer, so without a copy of their own the specs and the compiler fail to resolve it, or run against whatever version happens to be present.

## Examples

```json title="Avoid"
{
  "peerDependencies": { "react": "^18.2.0 || ^19.0.0" },
  "peerDependenciesMeta": { "react": { "optional": true } }
}
```

```json title="Prefer"
{
  "peerDependencies": { "react": "^18.2.0 || ^19.0.0" },
  "peerDependenciesMeta": { "react": { "optional": true } },
  "devDependencies": { "react": "19.2.0" }
}
```
