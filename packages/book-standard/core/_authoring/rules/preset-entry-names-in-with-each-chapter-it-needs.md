---
level: must
fact-type: artefact-holds-rule
about:
  role: holder
  concept: preset-entry
with: []
tightens: null
---

Every **preset entry** names in its `with` each **chapter** it needs beyond its reader's **chapter**
and its **rule**'s **chapters**.
Its `with` names no **chapter** it does not need, none of these **chapters**,
and none another of them requires or lies under.

## Why

An entry that lacks in its `with` a chapter it needs applies where that chapter is absent,
and one whose `with` names a chapter it does not need is lost where that chapter is absent
though its setting holds there;
an entry keyed by a rule chosen for its chapters instead of the rule it holds is turned off with
that rule and hides from its own rule the setting that holds it.

## Examples

```yaml title="Avoid"
# implementations/@biome/_code/presets/biome.yaml: the test domain needs bun-test
test-runs-unconditionally:
  - with:
      - typescript
    biome.jsonc:
      linter:
        domains:
          test: all
```

```yaml title="Prefer"
# implementations/@biome/_code/presets/biome.yaml
test-runs-unconditionally:
  - with:
      - typescript
      - bun-test
    biome.jsonc:
      linter:
        domains:
          test: all
```
