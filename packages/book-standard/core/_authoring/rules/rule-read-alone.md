---
level: should
fact-type: participant-reads-artefact
about:
  role: artefact
  concept: rule
with: []
tightens: null
---

Every **rule** that tightens no other is read alone: its scope, its **exemptions** and the meaning of its **terms** stand in its own **text**, in the **records** its **terms** name or in a **rule** it names.

## Why

A rule is delivered, overridden and checked by its slug alone, so a scope or an exception left in the rule it was split from never reaches its reader, who applies it wider or narrower than it is — a complete requirement (ISO/IEC/IEEE 29148).

## Examples

```md title="Avoid"
<!-- core/_code/rules/temporary-file-named-unpredictably.md -->
Every temporary **file** is named unpredictably. Exempt: a **file** made
in a **folder** only its creator can open.

<!-- core/_code/rules/temporary-file-made-exclusively.md -->
Every temporary **file** is also made exclusively, with the same
exception.
```

```md title="Prefer"
<!-- core/_code/rules/temporary-file-named-unpredictably.md -->
Every temporary **file** is named unpredictably. Exempt: a **file** made
in a **folder** only its creator can open.

<!-- core/_code/rules/temporary-file-made-exclusively.md -->
Every temporary **file** is made exclusively. Exempt: a **file** made in
a **folder** only its creator can open.
```
