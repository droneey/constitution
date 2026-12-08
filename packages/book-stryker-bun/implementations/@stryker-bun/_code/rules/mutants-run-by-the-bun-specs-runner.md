---
level: must
fact-type: book-standard/test-code-proves-artefact
about:
  role: proved
  concept: book-standard/mutant
with: []
tightens: null
---

Every **mutant** of a unit runs through the bun-specs runner of `packages/stryker-bun`, and only on the lines the change touches, as its `changed-lines` ignorer leaves out the rest.

## Why

The runner records in the dry run which specs' cases reach each mutant, and runs a mutant only against those, or, when its code runs as the files load, against the specs that import its file; so a unit's mutation run takes minutes and not the hour Stryker's `command` runner takes over the whole suite. A mutant no case reaches is reported as not covered, which fails the threshold as a survivor does. knip names the package of a test runner after `testRunner`, and this runner comes from `packages/stryker-bun`, not from a package of that name, so knip is told to ignore it.

The ignorer makes the run measure the change. The change runs from where the work left the main line, `git merge-base HEAD origin/main`, or `main` when no remote names it, and on the main line itself from the first parent of its last commit, to the working tree: committed, staged, unstaged, and the unit's untracked files whole. A mutant whose node spans none of the changed lines is left out with its reason; a new file runs whole, and a changed spec, or a changed file Stryker does not mutate that a spec imports, runs whole the files the spec imports past their surfaces. Only a failure of git, no base to measure from, or settings of the specs the runner cannot read run every mutant. A change to the dependencies, the toolchain or a tool's settings is measured as any change is, on its own lines: like any change whose effect reaches code it leaves alone, its effect on that code is not measured. No result is stored or reused, so no cached kill hides a survivor.

## Examples

```json title="Prefer"
{
  "testRunner": "bun-specs",
  "ignorers": [
    "changed-lines"
  ]
}
```

```json title="Avoid"
{
  "testRunner": "command"
}
```
