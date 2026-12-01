---
level: must
fact-type: change-includes-artefact
about:
  role: artefact
  concept: native-project-file
with:
- git
tightens: null
---

No **native project file** is committed, in git or in any other repository.

## Why

Prebuild makes them again from the configuration, so a copy kept in the history drifts from it, and a reviewer reads a diff that no one wrote.

It builds on `generated-files-not-committed`.

## Examples

```text title="Avoid"
# .gitignore
node_modules/
.expo/
```

```text title="Prefer"
# .gitignore
node_modules/
.expo/
/ios
/android
```
