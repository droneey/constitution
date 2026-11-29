---
level: must
fact-type: value-has-measure
about: {role: value, concept: answer}
with: []
tightens: null
---

Every **answer** is bounded in **size** by a maximum the server holds.

## Why

An unbounded answer exhausts the caller that reads it and the server that builds it.

## Examples

```pseudo title="Avoid"
function sendAnswer(answer, output)
  call output.write(serialize(answer))
```

```pseudo title="Prefer"
let maxAnswerBytes = 5 MB

function sendAnswer(answer, output)
  let body = new BoundedBuffer(maxAnswerBytes, function()
    return new AnswerTooLargeError(maxAnswerBytes))

  call serializeInto(answer, body)
  call output.write(body)
```
