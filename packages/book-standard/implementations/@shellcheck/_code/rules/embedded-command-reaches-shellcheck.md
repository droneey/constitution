---
level: must
fact-type: artefact-reaches-artefact
about:
  role: reacher
  concept: code
with: []
tightens: null
---

Every piece of shell **code** another **file** holds reaches ShellCheck.
It reaches it through the **linter** of that **file**,
with ShellCheck pinned beside it where that **linter** runs the one it finds,
or through a **spec** that extracts it from the **file**;
shell **code** that reaches it in neither way moves into a **script** the other **file** runs.
Exempt: one **shell command** of literal words.

## Why

ShellCheck reads only a script, so shell code in an automation step,
an image's build steps or a hook's configuration is analysed only where something extracts it,
and a linter that finds no ShellCheck skips it without a word.

It builds on `rule-held-by-a-tool-where-one-can`.

## Examples

```yaml title="Avoid"
# lefthook.yml
pre-commit:
  commands:
    format:
      run: for file in {staged_files}; do biome format $file; done
```

```yaml title="Prefer"
# lefthook.yml
pre-commit:
  commands:
    format:
      run: scripts/check-format.sh {staged_files}
```
