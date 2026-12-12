---
level: should
fact-type: formatter-uses-setting
about:
  role: formatter
  concept: formatter
with: []
tightens: null
---

While neither its **language** nor the **formatter** fixes the **indent**,
every **formatter** indents by `${parameter.indent-width}` spaces.

## Why

Formatters that disagree on the indent make files of one repository read differently in every
editor, terminal and side-by-side diff.

## Examples

```text title="Avoid"
code      indent 4
Markdown  indent 2
YAML      indent 2
```

```text title="Prefer"
code      indent 2
Markdown  indent 2
YAML      indent 2
```
