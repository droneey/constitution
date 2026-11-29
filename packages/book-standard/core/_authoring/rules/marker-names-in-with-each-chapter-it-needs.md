---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: marker}
with: []
tightens: null
---

Every **marker** names in its `with` each **chapter** it needs beyond its own **chapter**'s **reach**, and no **chapter** it does not need or that another of its **chapters** requires.

## Why

A marker on a concept of an independent chapter names a concept its own chapter does not see, so without that chapter in its `with` it reads as nonsense and finds files in projects that never hold the concept, while a `with` naming what its chapter already reaches records one need twice; with it, the marker applies only where every chapter it names is declared.

## Examples

```yaml title="Avoid"
# languages/@python/markers.yaml
- id: message-file.is.python
  concept: message-file          # localization's concept, out of python's reach
  with: []
  pattern: '**/*_messages.py'
```

```yaml title="Prefer"
# languages/@python/markers.yaml
- id: message-file.is.python
  concept: message-file
  with: [localization]
  pattern: '**/*_messages.py'
```
