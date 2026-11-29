---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: example}
with: []
tightens: null
---

Every **example** a **rule** takes from one domain comes with one from another, or gives way to a neutral one.

## Why

An example from one domain reads as the rule's scope, so a reader in another domain takes the rule for someone else's.

## Examples

```md title="Avoid"
<!-- core/_architecture/rules/aggregate-references-another-by-identifier.md -->
Every **aggregate** refers to another by its **identifier**, as an order
holds its customer's identifier.
```

```md title="Prefer"
<!-- core/_architecture/rules/aggregate-references-another-by-identifier.md -->
Every **aggregate** refers to another by its **identifier**, as an order
holds its customer's identifier, or an appointment its patient's.
```
