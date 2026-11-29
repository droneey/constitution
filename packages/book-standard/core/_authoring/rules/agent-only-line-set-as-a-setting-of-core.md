---
level: must
fact-type: setting-lies-in-file
about: {role: setting, concept: setting}
with: []
tightens: null
---

Every line of a **file** that only **agents** read, and no **chapter**'s **tool**, lies in a **preset** of **core** as a **setting**.

## Why

A line no chapter's tool reads has no tool's preset to lie in, so without a reader of its own it is written by hand and stays behind when its rule is lowered or turned off.

## Examples

```text title="Avoid"
AGENTS.md   a line asking agents to read PROJECT.md first, written by hand
```

```yaml title="Prefer"
# core/_code/presets/core.yaml
agent-reads-the-project-first:
  AGENTS.md:
    - Read PROJECT.md before a change.
```
