---
level: must
fact-type: failure-handled-by-code
about:
  role: code
  concept: function
with: []
tightens: null
---

Every **function** a **script** calls
as a condition checks the result of each **shell command** it runs.
A **function** is called as a condition where its result is tested, such as by `if`, `elif`,
`while`, `until`, `!` or an and-or list.

## Why

Errexit does not fire inside a function called as a condition,
so a shell command that fails inside it is passed over,
and the function answers with the result of its last one.

It builds on `failure-never-dropped-unread`.

## Examples

```bash title="Avoid"
invoice_archive_ready() {
  local archive="$1"
  tar -tzf "$archive" > /dev/null # a broken archive passes
  [[ -s "$archive.sha256" ]]
}

if invoice_archive_ready "$archive"; then
  upload_invoice_archive "$archive"
fi
```

```bash title="Prefer"
invoice_archive_ready() {
  local archive="$1"
  tar -tzf "$archive" > /dev/null || return 1
  [[ -s "$archive.sha256" ]]
}

if invoice_archive_ready "$archive"; then
  upload_invoice_archive "$archive"
fi
```
