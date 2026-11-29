---
level: must
fact-type: block-fixes-incidental-detail
about: {role: detail, concept: incidental-detail}
with: []
tightens: null
---

Every **incidental detail** **core** fixes, such as a **folder**, a suffix, a **file**'s **name**, a **name case** or the **word** of a kind of **name**, is the default of a **rule parameter**. Exempt: a measure a **rule** sets, such as a limit, a width or a **duration**.

## Why

A detail only some ecosystems choose binds the rest to one house's style unless a chapter can set it otherwise.

## Examples

```text title="Avoid"
core/_architecture/rules/use-case-lives-in-its-folder.md
  Every **use case** lives in `use-cases/`.
```

```text title="Prefer"
core/vocabulary.yaml
  parameters:
  - {id: use-case-folder, type: text, default: use-cases, tighten: null}
core/_architecture/rules/use-case-lives-in-its-folder.md
  Every **use case** lives in ${parameter.use-case-folder}/.
```
