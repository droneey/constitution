---
level: must
fact-type: artefact-justified-by-need
about: {role: artefact, concept: personal-data}
with: [people]
tightens: personal-data-collected-only-for-its-purpose
---

Every **permission** the **app** declares or asks for that opens **personal data** is the narrowest that a **capability** it offers needs. It takes approximate location over precise, the photos the **person** picks over the whole library, and while in use over always.

## Why

A permission wider than its capability needs, or one no capability needs, opens personal data the purpose never called for — data minimisation.

## Examples

```xml title="Avoid"
<!-- app/src/main/AndroidManifest.xml -->
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" /> <!-- to show nearby stores and attach one receipt photo -->
```

```xml title="Prefer"
<!-- app/src/main/AndroidManifest.xml -->
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```
