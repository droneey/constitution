---
level: must
fact-type: call-carries-value
about: {role: value, concept: outside-input}
with: []
tightens: null
---

All **outside input** reaches an **interpreter**, such as a **store**'s query language, a shell, markup, a template or a log line, only as its parameters, through its encoder or, for markup input reaching the **interpreter** rendering it, through a sanitiser that keeps only the elements, attributes and schemes allowed.

## Why

Text joined into code lets whoever wrote the text write the code.

## Examples

```pseudo title="Avoid"
query("select * from users " +
  "where email = '" + email + "'")
```

```pseudo title="Prefer"
query("select * from users " +
  "where email = ?", [email])
```
