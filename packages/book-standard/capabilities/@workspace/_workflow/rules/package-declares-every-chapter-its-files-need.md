---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: package
with: []
tightens: null
---

Every **package** lists among its own **chapters** each **chapter** its **files** need, never relying on the root's or another **package**'s. A **file** needs the **chapter** of its **language** or **format**, and of each **tool** the **repository** checks such **files** with one **package** at a time.

## Why

A package that relies on a chapter only the root or another package lists has files no tool of its own checks: the root's checks may not reach them, so they drift unseen, and once the package is lifted out into a repository of its own it loses that chapter's rules and checks altogether.

## Examples

```yaml title="Avoid"
# constitution.yaml
chapters:
- workspace
- json
- yaml
- syncpack
- yamllint
---
# packages/money/constitution.yaml: its manifest and its YAML files left to the root's list
chapters:
- workspace
- typescript
- biome
```

```yaml title="Prefer"
# constitution.yaml
chapters:
- workspace
- json
- yaml
- syncpack
- yamllint
---
# packages/money/constitution.yaml
chapters:
- workspace
- typescript
- json
- yaml
- biome
- syncpack
- yamllint
```
