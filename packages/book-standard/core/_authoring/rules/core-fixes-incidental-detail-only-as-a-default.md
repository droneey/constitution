---
level: must
fact-type: block-fixes-incidental-detail
about:
  role: detail
  concept: incidental-detail
with: []
tightens: null
---

Every **incidental detail** **core** fixes is the default of a **rule parameter**.
Every **incidental detail** that is the template of a **name**
or an option of a **tool** lies in the **chapter** that owns it, or nowhere.

## Why

A detail only some ecosystems choose binds the rest to one house's style
unless a chapter can set it otherwise,
and a name's template or a tool's option binds them even as a default in core,
since a name that matters to a tool is the tool's chapter to give.

## Examples

```text title="Avoid"
core/_architecture/rules/use-case-lives-in-its-folder.md
  Every **use case** lives in `use-cases/`.
```

```text title="Prefer"
core/vocabulary.yaml
  parameters:
  - id: use-case-folder
    type: text
    default: use-cases
    tighten: null
core/_architecture/rules/use-case-lives-in-its-folder.md
  Every **use case** lives in `${parameter.use-case-folder}/`.
```
