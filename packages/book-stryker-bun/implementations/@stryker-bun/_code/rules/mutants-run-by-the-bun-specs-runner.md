---
level: must
fact-type: book-standard/test-code-proves-artefact
about:
  role: proved
  concept: book-standard/mutant
with: []
tightens: null
---

Every **mutant** of a unit runs through the bun-specs runner of `packages/stryker-bun`.

## Why

The runner records in the dry run which specs' cases reach each mutant,
and runs a mutant only against those, or, when its code runs as the files load,
against the specs that import its file;
so a unit's mutation run takes minutes
and not the hour Stryker's `command` runner takes over the whole suite.
A mutant no case reaches is reported as not covered,
which fails the threshold as a survivor does. knip names the package of a test runner
after `testRunner`, and this runner comes from `packages/stryker-bun`,
not from a package of that name, so knip is told to ignore it.
A mutant left out of a run, or a result reused from an earlier one, lets a survivor hide,
so the runner runs every mutant and stores no result.

## Examples

```json title="Prefer"
{
  "testRunner": "bun-specs",
  "coverageAnalysis": "perTest"
}
```

```json title="Avoid"
{
  "testRunner": "command"
}
```
