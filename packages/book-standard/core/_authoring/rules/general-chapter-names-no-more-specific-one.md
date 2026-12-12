---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: chapter
with: []
tightens: null
---

No **file** of a **chapter** or of **core** names a **more specific chapter**,
its vendor or its **files**.
**Core** names no **language**, **tool**, **library**, product,
vendor or version other than an open standard, a law or a standards body, such as NIST or OWASP,
the Constitution's own **files** and the Constitution's own **tool**.
A **path** of a **book**'s own tree, written to show where a **rule** or a **record** lies,
names none.

## Why

A general chapter, and core above all, binds every project that holds it,
whatever its more specific chapters, so a name of one of them, or of a language, tool,
product or version, reads as nonsense in a project without it
and ties the general rule to one house's stack,
which the next stack it meets finds written for another; knowledge flows up instead,
as the specific chapter marks the general concept with its own markers.

## Examples

```md title="Avoid"
<!-- capabilities/@distribution/_code/rules/manifest-declares-its-licence.md -->
Every **manifest** declares its licence, as `license` in `package.json`.
```

```md title="Prefer"
<!-- capabilities/@distribution/_code/rules/manifest-declares-its-licence.md -->
Every **manifest** declares its licence.

<!-- implementations/@js-runtime/_code/rules/license-field-set.md, tightens: manifest-declares-its-licence -->
Every `package.json` sets `license`.
```
