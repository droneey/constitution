---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referent, concept: file}
with: []
tightens: null
---

Every **file** local to one machine is on the **ignore list**. Such **files** include the **local environment file** and a **person**'s overrides of the project's **tools**.

## Why

A file of one machine that is committed replaces every other machine's setup with its own at their next pull.

## Examples

```text title="Avoid"
ignore list
  build/

tracked
  .env.local
  .editor/settings.local
```

```text title="Prefer"
ignore list
  build/
  .env.local
  .editor/settings.local
```
