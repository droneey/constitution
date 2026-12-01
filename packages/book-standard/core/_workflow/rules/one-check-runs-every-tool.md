---
level: must
fact-type: run-executes-artefact
about:
  role: run
  concept: check
with: []
tightens: null
---

One **check** runs every **tool** that holds a **rule**. It hands each **tool** every **file** of the kinds it reads, wherever the project keeps it, never a list of **paths** written once by hand. Each **tool** that reads a **folder**'s **files** leaves out each **path** the **folder**'s declaration excludes. It runs the **specs** after the other **tools**, and the mutation **gate** last.

## Why

A tool run apart from the one check is skipped by whoever does not know it exists, a tool handed paths someone wrote down never reads a file of its kind added later, and a tool that reads excluded paths holds data, fixtures or another team's code to rules never written for them until the project turns it off. Each way, a change passes for one person and fails for the next — the single build gate of continuous integration.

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
