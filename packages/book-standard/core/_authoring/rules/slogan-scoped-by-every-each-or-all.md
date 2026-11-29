---
level: should
fact-type: text-contains-word
about: {role: text, concept: slogan}
with: []
tightens: null
---

Every **slogan** states its scope by every, each or all where its **rule** means all its subjects, never by an article.

## Why

A slogan that leaves its scope to an article is read by one reader as all its subjects and by another as some, so the rule binds each of them differently.

## Examples

```md title="Avoid"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
A **call across a process boundary** has a **timeout**.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**.
```
