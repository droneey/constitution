---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: chapter}
with: []
tightens: null
---

No **file** of a **chapter** or of **core** names a **more specific chapter**, its vendor or its **files**. A **path** of a **book**'s own tree, written to show where a **rule** or a **record** lies, names none.

## Why

A general chapter binds every project that holds it, whatever its more specific chapters, so a name of one of them reads as nonsense in a project without it and ties the general rule to one stack; knowledge flows up instead, as the specific chapter marks the general concept with its own markers.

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
