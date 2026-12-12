---
level: should
fact-type: value-written-in-artefact
about:
  role: artefact
  concept: field
with:
- integrations
tightens: null
---

Every **field** **error** the **remote system** returns is shown on the **field** it names.

## Why

An error shown away from its field leaves the user searching the form
for what the remote system refused.

## Examples

```pseudo title="Avoid"
function onSaveRefused(refusal, form)
  when refusal
    is InvalidInput then showToast(refusal.message)
```

```pseudo title="Prefer"
function onSaveRefused(refusal, form)
  when refusal
    is InvalidInput then
      for problem in refusal.problems
        form.setFieldError(problem.field, problem.message)
```
