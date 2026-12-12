---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: preset-entry
with: []
tightens: null
---

Every value a **rule parameter** gives that a **preset entry**, or a **plugin** it copies, writes,
such as a **folder**, a suffix, a **file**'s **name** or a list of **words**,
is the value of a **rule parameter** that the **statement** of the entry's **rule** names,
written by its **parameter reference** in whatever form the entry writes it, such as a **path**,
a **pattern** or a **module**'s dotted **name**.
A **file**'s ending is the entry's own and no such value.
Each **name** of a **file** or **word** no **rule parameter** gives,
such as a placeholder no **chapter** sets or a **name** a **tool**,
a **framework** or a shipped build fixes, the entry writes itself,
never through a **parameter reference** it only coincides with.

## Why

An entry that writes such a value itself goes on checking a path or a word that no longer exists
once a chapter or the project sets the parameter otherwise,
and an entry that reads a parameter its rule never names changes with a value the rule does not
speak of, so a chapter that sets it for one rule changes the check of another; a name written
through the reference of a parameter it only coincides with moves when that parameter is set
otherwise, while the tool or the build keeps the old name, so the entry checks or runs a file that
does not exist.

## Examples

```yaml title="Avoid"
# implementations/@knip/_code/presets/knip.yaml
spec-only-for-behaviour:              # its statement names ${parameter.spec}
  knip.jsonc:
    ignore:
      - '**/*.test.*'                  # the value, written itself
      - '**/${parameter.fake}'         # a parameter the rule never names
```

```yaml title="Prefer"
# implementations/@knip/_code/presets/knip.yaml
spec-only-for-behaviour:
  knip.jsonc:
    ignore:
      - '**/${parameter.spec}'
```

```yaml title="Avoid"
# implementations/@js-runtime/@bun/@bun-test/_workflow/presets/bun-test.yaml
one-check-runs-every-tool:            # Bun fixes its `test` command
  package.json:
    scripts:
      test:unit: CI=1 bun ${parameter.spec}   # a parameter it only coincides with
```

```yaml title="Prefer"
# implementations/@js-runtime/@bun/@bun-test/_workflow/presets/bun-test.yaml
one-check-runs-every-tool:
  package.json:
    scripts:
      test:unit: CI=1 bun test
```
