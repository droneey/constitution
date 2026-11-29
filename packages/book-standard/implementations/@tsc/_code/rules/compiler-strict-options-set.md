---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: configuration}
with: []
tightens: null
---

Every **unit**'s **compiler** **configuration** sets the strict options — `strict`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`.

## Why

An option left unset lets the compiler pass what the rules it holds forbid, such as an index read that may miss with no check or an override with no keyword, so the gate passes code those rules refuse.

## Examples

```json title="Avoid"
{
  "compilerOptions": {
    "strict": true
  }
}
```

```json title="Prefer"
{
  "compilerOptions": {
    "strict": true,
    "exactOptionalPropertyTypes": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "verbatimModuleSyntax": true
  }
}
```
