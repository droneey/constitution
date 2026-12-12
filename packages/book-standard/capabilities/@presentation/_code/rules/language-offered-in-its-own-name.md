---
level: should
fact-type: artefact-has-name
about:
  role: artefact
  concept: control
with:
- localization
tightens: null
---

Every **natural language**, such as one a **control** offers or one offered
as the **active locale**, is offered in its own name and script, such as "Українська" or "Deutsch",
never by a flag.

## Why

A reader finds their language by its name, and a flag names a country,
which many languages share and many countries split.

## Examples

```pseudo title="Avoid"
LanguagePicker(options: [
  { language: "en", icon: FlagUnitedKingdom },
  { language: "uk", icon: FlagUkraine },
  { language: "de", icon: FlagGermany }
])
```

```pseudo title="Prefer"
LanguagePicker(options: [
  { language: "en", label: "English" },
  { language: "uk", label: "Українська" },
  { language: "de", label: "Deutsch" }
])
```
