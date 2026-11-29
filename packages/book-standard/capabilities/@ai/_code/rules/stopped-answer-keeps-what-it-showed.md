---
level: must
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: model-output}
with: [presentation]
tightens: null
---

Every streamed **model output** the **person** stops keeps what it showed on the **screen**, marked as unfinished.

## Why

An answer erased when stopped takes with it the part the person already read and wanted.

It builds on `streamed-output-marked-unfinished`.

## Examples

```pseudo title="Avoid"
function onStop(answer)
  answer.cancel()
  removeAnswer(answer.id)
```

```pseudo title="Prefer"
function onStop(answer)
  answer.cancel()
  updateAnswer(answer.id, { text: answer.text, isUnfinished: true })
```
