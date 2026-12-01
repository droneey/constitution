---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: app
with: []
tightens: null
---

Every **natural language** picked inside the **app** is kept by the system as its **per-app language**, never stored by the **app** itself, or, on a system with no **per-app language** and no **page** to set one, by the **platform**'s compatibility **library**, which hands it to the system once the system has one. On a system that has a **per-app language** or a **page** to set one, the **app** hands the choice to the system or, where the system lets no **app** set its **per-app language**, its picker opens the **app**'s **page** in the system's **settings**. The **app** reads its **per-app language** as its **user**'s explicit choice, when it starts and again when it changes.

## Why

A choice the app stores beside the system's is a second store of one choice, which soon disagrees with the first, and a person looks for the app's language where they set every other app's — a single source of truth.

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
