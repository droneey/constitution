---
level: must
fact-type: name-contains-word
about: {role: name, concept: slug}
with: []
tightens: null
---

While two **chapters** add a form one **word** names, every **slug** of their **rules** says whose form it is by a **word** for its **chapter**'s subject, such as a **language** or a **format**, never where the **rule** lies by a **word** for its **slice**, its **folder** or its `with`.

## Why

A slug that names where its rule lies turns false the day the rule moves, while one that names whose form it is stays true wherever the rule is filed — intention-revealing names.

## Examples

```text title="Avoid"
implementations/@biome/_code/rules/import-type-written-in-the-code-slice.md   with: [typescript]
  tightens: type-only-import-written-as-import-type
```

```text title="Prefer"
implementations/@biome/_code/rules/import-type-written-for-typescript.md      with: [typescript]
  tightens: type-only-import-written-as-import-type
```
