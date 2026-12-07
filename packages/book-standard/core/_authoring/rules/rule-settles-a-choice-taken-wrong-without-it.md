---
level: should
fact-type: artefact-has-concern
about:
  role: artefact
  concept: rule
with: []
tightens: null
---

Every **rule** settles a choice that matters and that a competent engineer or an **agent** takes wrong without it. Such a choice has several plausible answers, such as where the border of a **module** runs, what a **contract** promises, how the data a **program** keeps changes or how a **secret** is guarded, and its wrong answer is one an **agent** gives unprompted, on a **task** that does not raise the choice. No **rule** demands what such an engineer does anyway, or bars what only a deliberate complication reaches.

## Why

A rule on a choice nobody takes wrong costs every reader and every agent its reading and crowds out the rules that guard real forks, and a rule that bars what nobody does unasked stops ordinary work for no harm, so the book turns into a cage its projects override instead of a guide at the places a written rule changes the outcome — the killer items of a checklist, as The Checklist Manifesto keeps them.

## Examples

```md title="Avoid"
<!-- core/_code/rules/boolean-name-is-a-positive-predicate.md -->
Every **boolean name** is a positive **predicate**, never a negated
one.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout** and ends
when its caller stops waiting. The **timeout** is sized to the system
it calls and to what the **call** does, never left at its
**library**'s default.
```
