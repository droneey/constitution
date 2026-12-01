---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: record
with: []
tightens: null
---

Every **chapter level** and every **slice** holds a `vocabulary.yaml` and a `markers.yaml`, empty or not, and a **chapter**'s also a `chapter.yaml`. Every field of a **rule**'s front matter, of `book.yaml`, of a `chapter.yaml`, of a `vocabulary.yaml`'s top and of a **record** is written, as `null`, `[]` or `{}` where it is empty. A **marker** writes `host` only where it reads content, `pos` and `neg` only where it reads **paths** or content, and `with` only where it names a **chapter**.

## Why

A record file or a field left out reads to one reader as empty and to another as forgotten, and a tool that reads a place or a record by its files and fields cannot tell a choice from an omission; a marker's field its form never reads, written as `null`, offers a choice no marker of that form has.

## Examples

```yaml title="Avoid"
# languages/@toml/chapter.yaml
requires: []
```

```yaml title="Prefer"
# languages/@toml/chapter.yaml
requires: []
sets: {}
```
