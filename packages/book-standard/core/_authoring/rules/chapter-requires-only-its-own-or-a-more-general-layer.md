---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: chapter
with: []
tightens: null
---

Every **chapter** requires only **chapters** of its own **layer** or of a more general one.

## Why

A general chapter that requires a specific one turns that chapter on in every project of the general one, so knowledge flows down the layers instead of up, and the general chapter's rules come to lean on a stack most of its projects lack.

## Examples

```yaml title="Avoid"
# capabilities/@presentation/chapter.yaml
requires:
- react
```

```yaml title="Prefer"
# implementations/@react/chapter.yaml
requires:
- presentation
- typescript
```
