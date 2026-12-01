---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: secret
with: []
tightens: null
---

Every **secret** the **app** copies carries each **mark** the system offers to keep a copied **value** private. Such **marks** keep it on the device, off the clipboard the **user**'s other devices share, and out of the system's display of what was copied; such **secrets** include a one-time code, a **password** and a key.

## Why

A synced clipboard carries an unmarked secret to the user's other devices, and the system shows what was copied to whoever looks at the screen.

## Examples

```kotlin title="Avoid"
fun copyRecoveryCode(clipboard: ClipboardManager, code: String) {
    clipboard.setPrimaryClip(ClipData.newPlainText("recovery code", code))   // shown in the clipboard preview
}
```

```kotlin title="Prefer"
fun copyRecoveryCode(clipboard: ClipboardManager, code: String) {
    val clip = ClipData.newPlainText("recovery code", code)

    clip.description.extras = PersistableBundle().apply {
        putBoolean(ClipDescription.EXTRA_IS_SENSITIVE, true)
    }
    clipboard.setPrimaryClip(clip)
}
```
