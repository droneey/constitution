---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: preset-entry}
with: []
tightens: null
---

Every **preset entry** lies in a **preset** of the **chapter** of the **tool** that reads its **settings**. One only **agents** read lies in a **preset** of **core**. Each lies in the **slice** of the **rule** it holds, or at the **chapter level** where it is keyed by `'*'`.

## Why

An entry filed apart from its reader is not found where the reader's configuration is computed, and stays behind when its last rule leaves; a line no chapter's tool reads, such as one only agents read, has no tool's chapter to lie in, so without core as its reader's chapter it is written by hand and stays behind when its rule is lowered or turned off; and an entry under `'*'` lies at the chapter level, so a project that turns a slice off still has its tool wired.

## Examples

```yaml title="Avoid"
# implementations/@dependency-cruiser/_code/presets/dependency-cruiser.yaml
domain-imports-only-itself-and-the-kernel:
  .dependency-cruiser.jsonc:
    forbidden[name=domain-reaches-only-itself-and-the-kernel]:
      severity: error
```

```yaml title="Prefer"
# implementations/@dependency-cruiser/_architecture/presets/dependency-cruiser.yaml
domain-imports-only-itself-and-the-kernel:
  .dependency-cruiser.jsonc:
    forbidden[name=domain-reaches-only-itself-and-the-kernel]:
      severity: error
```
