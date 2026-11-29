---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: served-file}
with: []
tightens: null
---

Every fixed-name **served file** that names other **served files** of its release, holds its **settings** or holds its **code** is revalidated on every use. A fixed-name **served file** is one served under a **name** that stays the same when its content changes, such as the **document**, the served **settings** and the **service worker**'s script.

## Why

Such a file names the hashed files of its release, holds its settings or holds its code, so a stale copy makes the tab load a release that no longer exists, settings that no longer hold or code the release replaced.

## Examples

```text title="Avoid"
GET /index.html
Cache-Control: max-age=86400

GET /settings.json
Cache-Control: max-age=86400
```

```text title="Prefer"
GET /index.html
Cache-Control: no-cache

GET /settings.json
Cache-Control: no-cache
```
