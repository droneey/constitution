---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: state}
with: []
tightens: null
---

Every piece of input and view **state** survives the system's lifecycle. Going to the background, being suspended and being ended by the system lose none of it. Exempt: a **secret** typed into a field.

## Why

The system ends apps without asking, and a user who comes back to find what they left gone has lost their work.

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
