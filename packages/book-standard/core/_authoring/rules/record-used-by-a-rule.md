---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referent
  concept: record
with: []
tightens: null
---

Every **record** is used by a **rule**: directly, through the **records** that refer to it, or, for a **marker**, through its **concept**.

## Why

A record no rule reaches binds nothing and is read by no one, yet its word blocks the same word for another concept in its reach and its marker runs on every build, so it costs every reader and every check for nothing; a preset entry keeps no record alive, since presets lie below rules and read only what their rule names.

## Examples

```text title="Avoid"
core/_architecture/vocabulary.yaml
  - id: stored-change   no rule or record refers to it
```

```text title="Prefer"
core/_architecture/vocabulary.yaml
  (stored-change deleted, or named by the rule that needs it)
```
