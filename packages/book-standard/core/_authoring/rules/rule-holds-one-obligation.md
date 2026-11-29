---
level: should
fact-type: artefact-has-concern
about: {role: artefact, concept: rule}
with: []
tightens: null
---

Every **rule** holds one **obligation**: one act or state demanded of its subjects, whose breach fails the way its Why names. Every other part of it is a qualifier of that **obligation**, of a closed list: its scope (where, when, for whom); further subjects of the same act; its **exemptions**, which only remove; the forms that same **checkable outcome** may take; the prohibition of the opposite of that same act; and one threshold on that act's own measure. A part is no qualifier where some case breaks it while keeping the **obligation**, or where its breach fails in a way the Why does not name.

## Why

A rule that bundles obligations is half remembered and half checked, and an override that lowers it lowers both; a shared origin, Why or example shows where two parts came from, not that they are one — the singular requirement.

## Examples

```md title="Avoid"
<!-- core/_code/rules/temporary-file-made-safely.md -->
Every temporary **file** is named unpredictably and made exclusively.
```

```md title="Prefer"
<!-- core/_code/rules/temporary-file-named-unpredictably.md -->
Every temporary **file** is named unpredictably.

<!-- core/_code/rules/temporary-file-made-exclusively.md -->
Every temporary **file** is made exclusively, failing where its name
already exists.
```

```md title="Avoid"
<!-- platforms/@client/@cli/_code/rules/help-printed-on-the-help-flags.md -->
Every **program** prints its help on standard output on `-h` and `--help`, and exits 0.
```

```md title="Prefer"
<!-- platforms/@client/@cli/_code/rules/help-printed-on-the-help-flags.md -->
Every **program** prints its help on standard output on `-h` and `--help`.

<!-- platforms/@client/@cli/_code/rules/help-flag-exits-successfully.md -->
Every **program** asked for its help exits 0.
```
