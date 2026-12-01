---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: app-manifest
with: []
tightens: null
---

Wherever the **app** offers a **natural language** written right to left, its **app manifest** sets `android:supportsRtl` to `true`.

## Why

Android mirrors an app's layout only where its app manifest sets `android:supportsRtl` to `true`, which is `false` by default, so an app that leaves it unset shows every screen backwards to a right-to-left reader, however its screens place what they hold.

It builds on `layout-mirrors-right-to-left`.

## Examples

```xml title="Avoid"
<!-- app/src/main/AndroidManifest.xml -->
<application
    android:label="@string/app_name"
    android:localeConfig="@xml/locales_config"> <!-- ships Arabic, yet never mirrors -->
</application>
```

```xml title="Prefer"
<!-- app/src/main/AndroidManifest.xml -->
<application
    android:label="@string/app_name"
    android:localeConfig="@xml/locales_config"
    android:supportsRtl="true">
</application>
```
