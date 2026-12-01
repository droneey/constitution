---
level: must
fact-type: artefact-reaches-artefact
about:
  role: reached
  concept: app
with: []
tightens: null
---

Every part of the **app**, such as a component the system starts for another **app**, a scheme or a **link** the **app** answers, a file type it opens and a share target, lets another **app** start it, send it data or read from it only where one of them needs to reach it.

## Why

Every open part is a door other apps on the device can open, and one left open by accident is a door nobody guards — least privilege.

## Examples

```xml title="Avoid"
<!-- app/src/main/AndroidManifest.xml -->
<activity android:name=".orders.OrderDetailsActivity" android:exported="true" /> <!-- no other app needs it -->
<receiver android:name=".sync.OrderSyncReceiver" android:exported="true" />
```

```xml title="Prefer"
<!-- app/src/main/AndroidManifest.xml -->
<activity android:name=".MainActivity" android:exported="true">
    <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
    </intent-filter>
</activity>
<activity android:name=".orders.OrderDetailsActivity" android:exported="false" />
<receiver android:name=".sync.OrderSyncReceiver" android:exported="false" />
```
