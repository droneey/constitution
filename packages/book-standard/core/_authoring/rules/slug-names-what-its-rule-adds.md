---
level: should
fact-type: artefact-named-after-artefact
about: {role: named, concept: rule}
with: []
tightens: null
---

Every **rule** that tightens another names in its **slug** what it adds to its parent, most often its **chapter**'s own form, such as a construct, an interface or a **unit**. Its **word** is no synonym of the one the **slug** of another **rule** tightening the same parent, in any **chapter**, uses.

## Why

A rule that adds nothing its slug can name repeats its parent, a slug that does not name what its rule adds leaves its reader to guess, and one that differs from a sibling's by a synonym alone hides that two chapters carry out one parent — intention-revealing names.

## Examples

```text title="Avoid"
languages/@typescript/_code/rules/expected-failure-documented-in-typescript.md
  tightens: expected-failure-documented-where-no-signature-names-it
```

```text title="Prefer"
languages/@typescript/_code/rules/expected-failure-named-by-a-throws-tag.md
  tightens: expected-failure-documented-where-no-signature-names-it
```

```text title="Avoid"
languages/@python/_code/rules/expected-failure-named-in-raises.md
languages/@typescript/_code/rules/expected-failure-named-in-throws.md
  both tightens: expected-failure-documented-where-no-signature-names-it
```

```text title="Prefer"
languages/@python/_code/rules/expected-failure-named-in-raises.md
languages/@typescript/_code/rules/expected-failure-named-by-a-throws-tag.md
  both tightens: expected-failure-documented-where-no-signature-names-it
```
