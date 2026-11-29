---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: catalogue-message}
with: []
tightens: null
---

No straight apostrophe in a **catalogue message** turns the **message parameter** after it into **text**.

## Why

A format that reads a straight apostrophe before a brace as the start of an escape shows the parameter after it as text, so a translator's ordinary apostrophe breaks the catalogue message in that one language.

## Examples

```text title="Avoid"
locales/fr catalogue
addedToList = "Ajouté à l'{listName}"
              shown: Ajouté à l{listName}
```

```text title="Prefer"
locales/fr catalogue
addedToList = "Ajouté à l’{listName}"
              shown: Ajouté à l’Anniversaire
```
