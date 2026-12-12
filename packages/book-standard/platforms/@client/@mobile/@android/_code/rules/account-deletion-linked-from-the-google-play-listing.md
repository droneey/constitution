---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referent
  concept: page
with:
- accounts
tightens: null
---

Wherever an **app** is listed on Google Play,
every **account** it creates can be deleted from a web **page** its listing links.

## Why

A person who no longer has the app, or the device it ran on, has no other way to leave,
and Google Play refuses an app whose listing links no such page.

It builds on `personal-data-erased-on-request`.

## Examples

```text title="Avoid"
Google Play Console > App content > Data safety > Data deletion
  Delete account URL: (none)
  Note: "Users can delete their account in the app under Settings."
```

```text title="Prefer"
Google Play Console > App content > Data safety > Data deletion
  Delete account URL: https://shop.example/account/delete
  The page signs the person in and deletes their account, with no install needed.
```
