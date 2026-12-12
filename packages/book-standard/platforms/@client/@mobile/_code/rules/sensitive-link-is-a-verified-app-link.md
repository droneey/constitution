---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: address
with: []
tightens: null
---

Every **link** the **app** answers that carries a **credential** or completes a flow
that grants **access** or confirms a payment, such as a **password** reset or a payment's return,
is a web **address** the system opens in the **app** only
once the **address**'s domain names the **app** as its own, never a custom scheme.
Exempt: a **link** of a custom scheme an identity provider requires for the answer to a sign-in,
where PKCE protects the sign-in
and a browser session the system keeps apart from the **app** runs it.

## Why

Any app can claim a custom scheme,
and the one that claims it first receives the code or the token meant for this app.

## Examples

```xml title="Avoid"
<!-- app/src/main/AndroidManifest.xml -->
<intent-filter>
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="shopapp" android:host="reset-password" /> <!-- any app can claim this scheme -->
</intent-filter>
```

```xml title="Prefer"
<!-- app/src/main/AndroidManifest.xml -->
<intent-filter android:autoVerify="true">
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="https" android:host="shop.example" android:pathPrefix="/reset-password" />
</intent-filter>
```
