---
level: must
fact-type: value-written-in-artefact
about:
  role: artefact
  concept: control
with:
- integrations
tightens: null
---

All **outside input** the **person** entered, such as through a **control**, survives a **request**, such as one to a **remote system**, that times out or loses its **connection**. It can be sent again without being typed again.

## Why

A person whose input a dropped connection erases must type it again, and many give up instead.

## Examples

```pseudo title="Avoid"
function onSubmit(form)
  let values = form.values
  form.reset()

  call sendMessage(values)  # a dropped connection loses what was typed
```

```pseudo title="Prefer"
function onSubmit(form)
  try
    call sendMessage(form.values)
    form.reset()
  catch failure
    when failure
      is Timeout, ConnectionLost then showRetry(function() onSubmit(form))
      else throw failure
```
