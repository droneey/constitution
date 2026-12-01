---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: state
with: []
tightens: null
---

Every **app** survives the system's lifecycle. Its input and view **state** survive being backgrounded, suspended and ended by the system. **Work** that has to finish after the **app** leaves the foreground goes to the system's background scheduler, never to a timer or a task of the **app**. Exempt: from the second sentence, a **secret** typed into a field; from the third, **work** the system keeps running in a mode it grants, such as audio, navigation or a call.

## Why

The system suspends and ends apps without warning, so what no scheduler and no saved state hold is lost — the mobile app lifecycle.

## Examples

```kotlin title="Avoid"
@Composable
fun DeliveryNoteField() {
    var note by remember { mutableStateOf("") }   // lost when the system ends the app

    TextField(value = note, onValueChange = { note = it }, label = { Text(stringResource(R.string.delivery_note)) })
}
```

```kotlin title="Prefer"
@Composable
fun DeliveryNoteField() {
    var note by rememberSaveable { mutableStateOf("") }

    TextField(value = note, onValueChange = { note = it }, label = { Text(stringResource(R.string.delivery_note)) })
}
```
