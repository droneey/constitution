---
level: must
fact-type: run-executes-artefact
about: {role: run, concept: check}
with: []
tightens: null
---

One **check** runs every **tool** that holds a **rule**.

## Why

A tool run apart from the one check is skipped by whoever does not know it exists, so a change passes for one person and fails for the next.

## Examples

```mermaid title="Diagram"
flowchart TD
  check[One check] --> format[Formatter]
  check --> lint[Linter]
  check --> types[Type checker]
  check --> tests[Tests]
  check --> secrets[Secret scan]
  format & lint & types & tests & secrets --> verdict[Pass or fail]
```
