---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: chapter}
with: []
tightens: null
---

No **chapter**'s `requires` lists a **chapter** that another **chapter** it lists, or a **chapter** above it in the tree, already requires, directly or through another.

## Why

A chapter listed beside another that already brings it records one need twice, so the reader of `chapter.yaml` cannot tell what the chapter builds on directly, and the list goes stale when the other chapter's own needs change.

## Examples

```yaml title="Avoid"
# implementations/@react/@react-native/chapter.yaml
requires: [typescript]      # react, above it, requires typescript
```

```yaml title="Prefer"
# implementations/@react/@react-native/chapter.yaml
requires: []
```
