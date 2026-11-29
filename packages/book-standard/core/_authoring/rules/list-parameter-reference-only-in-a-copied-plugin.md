---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: parameter-reference}
with: []
tightens: null
---

Every **parameter reference** of a **preset entry** to a list of **words** lies only in a **plugin** that the entry copies.

## Why

A list's reference written into an entry's own value is filled where no list can stand, so the entry checks the reference's text instead of the words it names.

## Examples

```yaml title="Avoid"
# implementations/@biome/_code/presets/biome.yaml
catch-all-name-never-used:
  biome.jsonc:
    files:
      ignore: [${parameter.catch-all-names}]
```

```yaml title="Prefer"
# implementations/@ast-grep/_code/presets/ast-grep.yaml
catch-all-name-never-used:
  sgconfig.yml:
    ruleDirs: [plugins/typescript]
# implementations/@ast-grep/_code/presets/plugins/typescript/catch-all-name-never-used.yml
#   regex: ^(${parameter.catch-all-names})$
```
