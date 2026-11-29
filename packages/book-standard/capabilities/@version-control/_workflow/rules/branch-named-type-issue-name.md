---
level: must
fact-type: artefact-has-name
about: {role: artefact, concept: version-control-branch}
with: []
tightens: null
---

Every **version-control branch** is named by its **branch type**, one of ${parameter.feature-branch-type}/, ${parameter.fix-branch-type}/ and ${parameter.hotfix-branch-type}/, and a **name** of lowercase **words** and digits joined by hyphens, as `<type><name>`. Wherever the project tracks its work in **tracked issues**, its **tracked issue**'s number and a hyphen come between the two, as `<type><issue>-<name>`. Exempt: the **main line**, and a **version-control branch** of an **update bot**.

## Why

A version-control branch named without its tracked issue's number cannot be traced to its tracked issue, and one named without its type tells its reviewer and the release automation nothing of the kind of change it carries.

## Examples

```text title="Avoid"
partial_refunds
dmytro/PartialRefunds
```

```text title="Prefer"
feature/140-partial-refunds
```
