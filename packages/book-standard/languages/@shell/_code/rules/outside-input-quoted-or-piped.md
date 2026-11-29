---
level: must
fact-type: call-carries-value
about: {role: value, concept: outside-input}
with: []
tightens: outside-input-reaches-interpreters-as-parameters
---

Every input from outside reaches a **program** as a quoted argument, a variable set for it or its **standard input**. It is never joined into **text** a shell parses, such as the argument of `eval`, the script `sh -c` runs or a command line built as a **string**. No variable the **program** reads as **code** or as a **path** to **code**, such as `BASH_ENV`, `LD_PRELOAD` or `PATH`, takes **outside input** other than a **value** of the **script**'s own environment.

## Why

Text joined into a command line is parsed as shell, and a value in a variable a program reads as code or as a path to code is run by it, so whoever wrote either runs commands of their own.

## Examples

```bash title="Avoid"
find_customer_invoices() {
  local customer_name="$1"
  sh -c "grep -rlF '$customer_name' invoices/"
}
```

```bash title="Prefer"
find_customer_invoices() {
  local customer_name="$1"
  grep -rlF -- "$customer_name" invoices/
}
```
