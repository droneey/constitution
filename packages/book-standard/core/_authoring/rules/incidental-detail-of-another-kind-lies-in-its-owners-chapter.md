---
level: must
fact-type: block-fixes-incidental-detail
about: {role: detail, concept: incidental-detail}
with: []
tightens: null
---

Every **incidental detail** that is the template of a **name** or an option of a **tool** lies in the **chapter** that owns it, or nowhere. Exempt: an **incidental detail** that is a measure a **rule** sets, such as a limit, a width or a **duration**.

## Why

A name's template or a tool's option fixed in core, even as a default, binds every project to one house's style, and a name that matters to a tool is the tool's chapter to give.

## Examples

```text title="Avoid"
core/_workflow/vocabulary.yaml
  parameters:
  - {id: branch-name, type: text, default: '<type>/<slug>', tighten: null}
```

```text title="Prefer"
capabilities/@version-control/_workflow/vocabulary.yaml
  parameters:
  - {id: branch-name, type: text, default: '<type>/<slug>', tighten: null}
```
