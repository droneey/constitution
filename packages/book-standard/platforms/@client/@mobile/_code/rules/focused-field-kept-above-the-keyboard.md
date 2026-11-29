---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: app}
with: []
tightens: null
---

While the on-screen keyboard is shown, every focused field of the **app** and its action stay above it.

## Why

A user who cannot see what they type, or the button that sends it, is stuck.

## Examples

```kotlin title="Avoid"
@Composable
fun MessageComposer(draft: String, onDraftChange: (String) -> Unit, onSend: () -> Unit) {
    Row(Modifier.fillMaxWidth()) {   // the keyboard covers the field and its send button
        TextField(value = draft, onValueChange = onDraftChange, modifier = Modifier.weight(1f))
        Button(onClick = onSend) { Text(stringResource(R.string.send)) }
    }
}
```

```kotlin title="Prefer"
@Composable
fun MessageComposer(draft: String, onDraftChange: (String) -> Unit, onSend: () -> Unit) {
    Row(Modifier.fillMaxWidth().imePadding()) {
        TextField(value = draft, onValueChange = onDraftChange, modifier = Modifier.weight(1f))
        Button(onClick = onSend) { Text(stringResource(R.string.send)) }
    }
}
```
