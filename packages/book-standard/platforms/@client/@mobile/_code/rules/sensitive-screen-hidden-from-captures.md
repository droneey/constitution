---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: personal-data
with:
- people
tightens: null
---

Every screen that shows a **secret** or **personal data** its **user** would not show to whoever looks at the device, such as a balance or a health record, is hidden from captures: the **app** blocks screenshots and screen recordings of it where the system allows it, and covers it in the snapshot the app switcher keeps.

## Why

Screenshots sync to the cloud and the app switcher shows the last screen to whoever holds the phone, so what was on it outlives the moment it was read.

## Examples

```kotlin title="Avoid"
class StatementActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { StatementScreen() }   // the balance shows in screenshots and in recent apps
    }
}
```

```kotlin title="Prefer"
class StatementActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        setContent { StatementScreen() }
    }
}
```
