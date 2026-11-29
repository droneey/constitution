---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: app}
with: []
tightens: null
---

Every **natural language** the **app** ships is declared to the system, which offers it as the **app**'s **per-app language**.

## Why

An app that declares no languages gets no per-app language in the system's settings, so its user changes the whole device's language to read it in another.

## Examples

```xml title="Avoid"
<!-- app/src/main/AndroidManifest.xml -->
<application
    android:label="@string/app_name"
    android:supportsRtl="true"> <!-- declares no languages, so the system offers no per-app language -->
</application>
```

```xml title="Prefer"
<!-- app/src/main/res/xml/locales_config.xml -->
<locale-config xmlns:android="http://schemas.android.com/apk/res/android">
    <locale android:name="en" />
    <locale android:name="pl" />
    <locale android:name="uk" />
</locale-config>

<!-- app/src/main/AndroidManifest.xml -->
<application
    android:label="@string/app_name"
    android:localeConfig="@xml/locales_config"
    android:supportsRtl="true">
</application>
```
