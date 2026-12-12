---
level: should
fact-type: occurrence-precedes-occurrence
about:
  role: earlier
  concept: interaction
with:
- integrations
tightens: null
---

Every **request** driven by typing, such as one to a **remote system**,
is sent once the typing pauses, for a pause the project sets,
never on every keystroke **interaction**.

## Why

A request per keystroke floods the remote system and shows results
for words the user is still typing.

## Examples

```pseudo title="Avoid"
SearchField(
  label: "Search products",
  onChange: function(query) searchProducts(query)
)
```

```pseudo title="Prefer"
let searchAfterPause = debounce(searchProducts, SEARCH_TYPING_PAUSE)

SearchField(
  label: "Search products",
  onChange: searchAfterPause
)
```
