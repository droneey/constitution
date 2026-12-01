---
level: must
fact-type: book-standard/run-reports-knowledge
about:
  role: run
  concept: book-standard/check
with: []
tightens: null
---

The **check** of the docs app builds its image, for the scan, with the repository's root as its context, and lints its compose file under `docker/compose/` with the others.

## Why

The image copies the packages the site reads from beside `apps/docs`, so a build whose context is the app's own folder fails before the scan. The compose file sits where the book's compose marker does not look.

## Examples

```json title="Prefer"
{
  "scripts": {
    "check:audit-image:osv-scanner": "bash … --context ../.. @… -- --all-vulns"
  }
}
```
