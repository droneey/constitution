---
level: must
fact-type: rule-has-level
about: {role: rule, concept: rule}
with: []
tightens: null
---

Every **rule** takes the **level** the cost of its breach sets. It is a MUST when a breach risks a **defect**, an unsafe state or a broken interoperation with another **program**, a **format**, a **contract** or a **tool** that reads the **code**, and a reviewer or a **tool** can tell a breach from compliance. It is a SHOULD when a breach only makes the **code** harder to read or to change, while the **program** still works as intended.

## Why

Levels chosen by each author's judgement are argued rule by rule, and one block's MUST is another's SHOULD for the same cost of a breach — RFC 2119 and the distinction SEI CERT draws between a rule and a recommendation.

## Examples

```md title="Avoid"
<!-- core/_code/rules/name-reveals-intent.md, level: must -->
Every **name** says what its thing is for.

## Why

A name that hides its purpose is looked up again, or guessed wrong, by every reader.
```

```md title="Prefer"
<!-- core/_code/rules/name-reveals-intent.md, level: should -->
Every **name** says what its thing is for.

## Why

A name that hides its purpose is looked up again, or guessed wrong, by every reader.
```
