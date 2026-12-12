---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: app
with: []
tightens: null
---

Every **natural language** picked inside the **app** is kept as the **app**'s **per-app language**,
never in a store of the **app**'s own.
The system keeps it or, while the system has no **per-app language**,
the **platform**'s compatibility **library** does.
Where the system lets no **app** set its **per-app language**,
the **app**'s picker opens the **app**'s **page** in the system's **settings**.
The **app** reads its **per-app language** as its **user**'s explicit choice,
when it starts and again when it changes.

## Why

A choice the app stores beside the system's is a second store of one choice,
which soon disagrees with the first,
and a person looks for the app's language where they set every other app's —
a single source of truth.

## Examples

```kotlin title="Avoid"
fun onLanguagePicked(languageTag: String) {
    preferences.edit { putString("language", languageTag) }   // a second store of the system's choice
    activity.recreate()
}
```

```kotlin title="Prefer"
fun onLanguagePicked(languageTag: String) {
    AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags(languageTag))
}
```
