---
level: must
fact-type: rule-tightens-rule
about: {role: tightening, concept: rule}
with: []
tightens: null
---

No **rule** tightens a **rule** of its own **chapter**, whatever the `with` of either, a **rule** of **core** counting **core** as its **chapter**.

## Why

A rule that tightens its own chapter's rules tightens what the chapter already says, so the chapter holds two answers to one question.

## Examples

```text title="Avoid"
core/_code/rules/member-name-never-repeats-its-owner.md
  tightens: name-reveals-intent
```

```text title="Prefer"
core/_code/rules/member-name-never-repeats-its-owner.md
  tightens: null
```
