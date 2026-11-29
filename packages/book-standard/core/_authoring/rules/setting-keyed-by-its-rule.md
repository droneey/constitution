---
level: must
fact-type: artefact-holds-rule
about: {role: holder, concept: preset-entry}
with: []
tightens: null
---

Every **preset entry** is keyed by the **rule** it holds. One its **tool** needs where no **rule** asks for it, such as its wiring, is keyed by `'*'`.

## Why

An entry filed under no rule is not found by its rule and survives the override that lowers or turns off that rule, so it holds a rule nobody keeps; a setting no rule asks for, keyed by a rule that asks for something else, is turned off with that rule though its tool still needs it and hides the settings that do hold that rule, while under `'*'` it says truthfully that no rule asks for it.

## Examples

```yaml title="Avoid"
# implementations/@biome/_code/presets/biome.yaml
lint-settings:
  biome.jsonc:
    linter:
      rules:
        complexity:
          noImportantStyles: error
```

```yaml title="Prefer"
# implementations/@biome/_code/presets/biome.yaml
declaration-never-important:
  biome.jsonc:
    linter:
      rules:
        complexity:
          noImportantStyles: error
```

```yaml title="Avoid"
# implementations/@biome/_code/presets/biome.yaml
one-formatter-per-language:
  biome.jsonc:
    vcs:
      enabled: true
```

```yaml title="Prefer"
# implementations/@biome/presets/biome.yaml
'*':
  biome.jsonc:
    vcs:
      enabled: true
```
