---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: reconciliation-run}
with: []
tightens: null
---

While the **config file** leaves out a field a later release added to a **section of the config file**, a **reconciliation run** changes nothing of what that field would manage.

## Why

A later field left out and left untouched, as an absent section is, keeps every config file written before it doing what it did, while a run that fills it in by default makes a decision the user never saw.

## Examples

```text title="Avoid"
# site.config, written before release 2.3 added `tls` to `site`
site:
  domain: shop.example
                                # the run issues a certificate by default
```

```text title="Prefer"
# site.config, written before release 2.3 added `tls` to `site`
site:
  domain: shop.example
                                # the run leaves the site's certificate as it is
```
