---
level: should
fact-type: formatter-uses-setting
about:
  role: formatter
  concept: formatter
with: []
tightens: null
---

While it breaks lines at all, every **formatter** breaks a line longer than
`${parameter.max-line-width}` columns.

## Why

Formatters that disagree on the width make one repository read differently in every editor and diff,
and at 80 columns a typed signature or a call of a few arguments breaks into several lines
that 100 keeps on one.

## Examples

```text title="Avoid"
code      indent 2, width 80
Markdown  indent 2, width 120
YAML      indent 2, width 80
```

```text title="Prefer"
code      indent 2, width 100
Markdown  indent 2, width 100
YAML      indent 2, width 100
```
