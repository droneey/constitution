---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: core}
with: []
tightens: null
---

**Core** names no **language**, **tool**, **library**, product, vendor or version other than an open standard, a law or a standards body, such as NIST or OWASP, the Constitution's own **files** and the Constitution's own **tool**.

## Why

Core binds every project, so a language or a tool it names binds the rest to one house's stack, and the next stack it meets finds rules written for another.

## Examples

```md title="Avoid"
<!-- core/_code/rules/case-order-shuffled.md -->
Every **run** of the **specs** shuffles its **cases**, with Vitest's
`sequence.shuffle` or pytest-randomly.
```

```md title="Prefer"
<!-- core/_code/rules/case-order-shuffled.md -->
Every **run** of the **specs** runs its **cases** in a random order.
```
