---
level: should
fact-type: participant-writes-artefact
about:
  role: written
  concept: document
with: []
tightens: null
---

Every **document** uses only the syntax the GitHub Flavored Markdown (GFM) specification defines: CommonMark's, with tables, task lists, strikethrough and autolinks. It uses nothing a **renderer** adds beyond the specification, such as alerts, footnotes or math. Exempt: a **document** a site's own **renderer** turns into **pages**, and the metadata a **tool** reads from a **file**, such as front matter or an attribute in braces, written in that **tool**'s form.

## Why

A document is read in the forge, in editors and by agents, and syntax only one renderer knows shows as stray marks everywhere else — CommonMark and the GitHub Flavored Markdown specification. A document a site renders is read through that site's renderer, whose syntax it may use.

## Examples

```md title="Avoid"
> [!WARNING]
> A refund cannot be undone.

Refunds reach the card in 5 to 10 days.[^bank]

[^bank]: Some banks take longer.
```

```md title="Prefer"
> **Warning:** a refund cannot be undone.

Refunds reach the card in 5 to 10 days; some banks take longer.
```
