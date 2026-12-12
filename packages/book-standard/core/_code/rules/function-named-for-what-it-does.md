---
level: should
fact-type: name-contains-word
about:
  role: name
  concept: function-name
with: []
tightens: null
---

Every **function name** gives its **function**'s kind in the **word** the vocabulary gives
that kind, and no kind's **word** names another kind.
Every **function name** that holds the **factory** **word**, `${parameter.factory-word}`,
names the building of a new **valid value** or **unit** by a **factory**
or a **checked constructor**.
No **function name** opens with a **hollow prefix**, one of `${parameter.hollow-prefixes}`.
Exempt: a **handler name** and an **imposed name**.

## Why

A name that hides its kind, opens with a hollow prefix or carries a factory's word on a function
that builds nothing leaves the caller to read the body before knowing whether a call acts,
may fail on its input, builds, cannot fail or only answers,
and two words for one kind split every search for it — command–query separation and parse,
don't validate.

## Examples

```pseudo title="Avoid"
function convertToEmail(text) -> Email | InvalidEmailError  # a parse, named as a conversion
```

```pseudo title="Prefer"
function parseEmail(text) -> Email | InvalidEmailError
```
