---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: marker
with: []
tightens: null
---

Every **marker** names in its `with` each **chapter** it needs beyond its own **chapter**'s **reach**, and no **chapter** it does not need or that another of its **chapters** requires.

## Why

A marker on a concept of an independent chapter names a concept its own chapter does not see, so without that chapter in its `with` it reads as nonsense and finds files in projects that never hold the concept, while a `with` naming what its chapter already reaches records one need twice; with it, the marker applies only where every chapter it names is declared.

## Examples

```yaml title="Avoid"
# languages/@python/_architecture/markers.yaml
- id: aggregate-repository.is.python
  concept: aggregate-repository  # data's concept, out of python's reach
  with: []
  glob:
  - '**/*_repository_port.py'
```

```yaml title="Prefer"
# languages/@python/_architecture/markers.yaml
- id: aggregate-repository.is.python
  concept: aggregate-repository
  with:
  - data
  glob:
  - '**/*_repository_port.py'
```
