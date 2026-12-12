---
level: must
fact-type: value-has-type
about:
  role: value
  concept: config-file-section
with: []
tightens: absence-shown-by-the-type
---

Every **section of the config file**
that it declares states every field the **program** manages there.
A field that holds nothing says so, written out and read as **absence**.
Exempt: a field a later release added to that **section of the config file**,
while the **config file** leaves it out.

## Why

A field the program fills in by default is a decision the user never saw,
and a config file that leaves one out is no longer the whole truth of what the reconciliation run
does, while a later field left out and left untouched, as an absent section is, keeps every config
file written before it doing what it did.

## Examples

```text title="Avoid"
# site.config
records:
  - name: www
    type: CNAME
    value: shop.example.net
                                # ttl and comment filled in by default
```

```text title="Prefer"
# site.config
records:
  - name: www
    type: CNAME
    value: shop.example.net
    ttl: 300
    comment: none
```
