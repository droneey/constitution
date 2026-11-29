---
level: should
fact-type: code-offers-code
about: {role: offered, concept: reconciliation-stage}
with: []
tightens: null
---

Each **reconciliation stage** can be run without the later ones, as a step its **user** takes on its own.

## Why

A user who can run only the whole must touch the managed world, or install what applies it, to learn what a config file means.

## Examples

```text title="Avoid"
$ sitectl --help
Commands:
  apply   Reach the state site.config declares
```

```text title="Prefer"
$ sitectl --help
Commands:
  validate   Check site.config
  render     Write what site.config implies
  plan       Show the changes that reach it
  apply      Carry out those changes
```
