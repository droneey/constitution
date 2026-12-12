---
level: should
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: readme
with: []
tightens: null
---

Every **repository**'s **readme** answers what a newcomer asks first.
For a reader who knows nothing else, it answers what the **repository** is,
what problem it solves and for whom, how to get it running as lines to copy into a terminal,
and how to change it or where that is written.

## Why

The readme is the first page anyone opens,
and one that leaves these questions open sends a newcomer to the code or to a person
for what one page could say.

## Examples

```md title="README.md"
# Invoices

Issues the shop's invoices and sends them to its customers.

## Run it

    scripts/setup
    scripts/run-dev

## Change it

Branch from `main`, run `scripts/check`, and open the change for review.
```
