---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: tab
with: []
tightens: null
---

Every **tab** handles release skew by a **release reload**,
which waits for the next navigation or its **user**'s consent.
The reload carries its **user**'s unsent input across.
A **tab** below the oldest release its server supports loads the current release that way.
A **service worker** that replaces another takes control of an open **page** only by one.
A **tab** whose lazily loaded file is gone does a full load of the navigation that failed,
or a **release reload**.
Every fixed-name **served file** is revalidated on every use.

## Why

A tab stays open across releases and asks for hashed files the new release no longer serves,
while a reload forced mid-task costs its user their work — versioned deploys and version skew.

## Examples

```ts title="Avoid"
if (response.status === HttpStatus.UpgradeRequired) {
  location.reload(); // drops what was typed
}
```

```ts title="Prefer"
if (response.status === HttpStatus.UpgradeRequired) {
  showBanner({
    message: "A new version of the shop is ready.",
    action: { label: "Reload", run: reloadKeepingDrafts },
  });
}
```
