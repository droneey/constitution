---
level: must
fact-type: artefact-holds-rule
about:
  role: holder
  concept: preset-entry
with: []
tightens: null
---

Every **preset entry** marked whole holds its **rule** whole in every **file** its **tool** checks under that entry. Its **tool** fails on every breach of the **rule** there and on nothing the **rule** allows, its **exemptions** included; an entry that holds only part of its **rule**, or holds it by a proxy such as a heuristic, carries no such **mark**.

## Why

An agent is given a rule an entry marks whole as its catalogue line alone, and trusts the check to name each breach of it. A mark on an entry that holds only part of its rule hides the rest from the agent, so a breach the tool misses passes both the agent and the check; a mark on an entry that also fails on what the rule allows sets the agent against a check whose rule it was never shown.

## Examples

```yaml title="Avoid"
# implementations/@biome/_code/presets/biome.yaml
unchecked-type-never-used:
  whole: true      # the lint fails on `any` written, never on a parameter left untyped
  biome.jsonc:
    linter:
      rules:
        suspicious:
          noExplicitAny: error
```

```yaml title="Prefer"
# implementations/@ruff/_code/presets/ruff.yaml
formatters-share-one-width:
  whole: true
  ruff.toml:
    line-length: ${parameter.max-line-width}
```
