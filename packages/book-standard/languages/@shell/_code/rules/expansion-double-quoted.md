---
level: must
fact-type: code-lies-in-code
about: {role: part, concept: code}
with: []
tightens: null
---

Every expansion of a parameter or a **shell command**'s output is double-quoted, in a **script** and in shell **code** another **file** holds. It holds for an array's elements too. Exempt: the right side of an assignment no builtin such as `local` or `export` takes, the word after `case`, the left side inside `[[ ]]`, everything inside `(( ))`, the right side of `==`, `!=` or `=~` inside `[[ ]]` where it is meant as a **pattern**, and the unquoted wrapper of the empty-array form `${<array>[@]+"${<array>[@]}"}`.

## Why

An unquoted expansion is split on spaces and expanded as a glob, so a file name with a space or a star becomes several arguments or other files.

## Examples

```bash title="Avoid"
archive_invoice() {
  local invoice_file="$1"
  cp -- $invoice_file $ARCHIVE_DIR/
}
```

```bash title="Prefer"
archive_invoice() {
  local invoice_file="$1"
  cp -- "$invoice_file" "$ARCHIVE_DIR/"
}
```
