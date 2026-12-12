---
level: must
fact-type: artefact-has-measure
about:
  role: artefact
  concept: file
with: []
tightens: null
---

Every **rule**'s **file**, its **examples** counted,
holds at most `${parameter.max-file-lines}` lines, as a **file** of **code** does.

## Why

A rule's file is a document, which the general bound on files of code leaves out,
yet each rule lies in a file of its own and is read whole by its reviewer and by the agent it binds;
one too long to read in one sitting is read in part, so the case its unread part decides is missed.

## Examples

```text title="Avoid"
core/_code/rules/request-validated.md   640 lines, nine examples of one demand
```

```text title="Prefer"
core/_code/rules/request-validated.md   90 lines, the two examples that show the demand
```
