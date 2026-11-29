---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: commit-footer}
with: []
tightens: null
---

Every **version-control commit**'s **footer** holds only **trailers**, such as `Signed-off-by`.

## Why

A trailer is data a tool reads, and prose in the footer is a body by another name that no tool can parse and nobody reviews.

## Examples

```text title="Avoid"
fix: Round invoice totals to the cent

Thanks to Ann for spotting this one!
Signed-off-by: Dan Roe <dan@shop.example>
```

```text title="Prefer"
fix: Round invoice totals to the cent

Reported-by: Ann Lee <ann@shop.example>
Signed-off-by: Dan Roe <dan@shop.example>
```
