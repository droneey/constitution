---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: chapter
with: []
tightens: null
---

Every **chapter** of a **language** or a **format** marks the kind of **file** it owns by a **path** **marker**.

## Why

A file kind no chapter marks is a plain file to every check, so the rules about that kind's files reach none of them, and the chapter that owns the format is the one place that knows its paths, which core, naming no language, cannot hold.

## Examples

```yaml title="Avoid"
# core/markers.yaml
- id: program-file.py
  concept: program-file
  glob:
  - '**/*.py'
```

```yaml title="Prefer"
# languages/@python/markers.yaml
- id: python-module.path
  concept: python-module
  glob:
  - '**/*.py'
```
