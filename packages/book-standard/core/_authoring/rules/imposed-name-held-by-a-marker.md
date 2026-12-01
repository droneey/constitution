---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: name
with: []
tightens: null
---

Every imposed **name** that a **tool**, a **language** or a standard reads is held by a **marker** of the **chapter**, or of **core**, that owns it, never by a **rule parameter**.

## Why

A name a tool, a language or a standard reads cannot be set otherwise by a chapter or a project, so a parameter for it offers a choice that breaks the tool, while a marker in the chapter that owns it finds the file wherever that chapter is held.

## Examples

```yaml title="Avoid"
# languages/@python/vocabulary.yaml
parameters:
- id: manifest-file-name
  type: text
  default: pyproject.toml
  tighten: null
```

```yaml title="Prefer"
# languages/@python/markers.yaml
- id: manifest.pyproject
  concept: manifest
  glob:
  - '**/pyproject.toml'
  pos:
  - pyproject.toml
  - apps/api/pyproject.toml
  neg:
  - apps/api/pyproject.toml.bak
```
