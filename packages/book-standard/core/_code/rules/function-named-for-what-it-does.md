---
level: should
fact-type: name-contains-word
about:
  role: name
  concept: function-name
with: []
tightens: null
---

Every **function name** gives its **function**'s kind in the **word** the vocabulary gives that kind, and no kind's **word** names another kind. Every **function name** that holds the **factory** **word**, ${parameter.factory-word}, names the building of a new **valid value** or **unit** by a **factory** or a **checked constructor**. No **function name** opens with a **hollow prefix**, one of ${parameter.hollow-prefixes}. No **derived value**'s or **conversion**'s **name** ends in the parts **word**, ${parameter.parts-word}. Every two **acts** that undo each other take a verb and its antonym, the same pair throughout. Exempt: from the first four sentences, a **handler name** and an **imposed name**.

## Why

A name that hides its kind, opens with a hollow prefix or carries a factory's word on a function that builds nothing leaves the caller to read the body before knowing whether a call acts, may fail on its input, builds, cannot fail or only answers, and two words for one kind split every search for it, while the parts word that ends a derived value's or a conversion's name reads as a build, so the caller takes an answer that cannot fail for one that may — command–query separation and parse, don't validate.

## Examples

```pseudo title="Avoid"
function convertToEmail(text) -> Email | InvalidEmailError  # a parse, named as a conversion
```

```pseudo title="Prefer"
function parseEmail(text) -> Email | InvalidEmailError
```

```pseudo title="Avoid"
function getParentOf(path) -> Path
```

```pseudo title="Prefer"
function getParent(path) -> Path
```
