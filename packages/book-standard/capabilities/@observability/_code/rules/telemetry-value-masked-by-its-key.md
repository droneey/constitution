---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: value
with: []
tightens: null
---

Every **value** of a **telemetry signal** whose key holds a **secret** word is masked
before any **output** or export.
That holds for every key at any depth, such as a **log record**'s field,
a **span**'s attribute or a **metric**'s exemplar.
A key holds a **secret** word when one of its words, found across its case and separators,
equals one of the **secret** words, `${parameter.secret-words}`, as a whole word.

## Why

A secret passed as a field by mistake is masked whichever code wrote it,
while a mask of exact keys misses a key that only holds a secret's name among other words,
and one of substrings masks the counts of tokens a span must carry.

## Examples

```pseudo title="Avoid"
# libs/telemetry-mask/mask
function mask(fields, secretWords)
  return mapEntries(fields, function(key, value)
    secretWords.includes(lowerCase(key)) ? masked : value)  # misses "refreshToken" and nested keys
```

```pseudo title="Prefer"
# libs/telemetry-mask/mask
function mask(fields, secretWords)
  return mapEntriesDeep(fields, function(key, value)
    holdsSecretWord(key, secretWords) ? masked : value)

function holdsSecretWord(key, secretWords)
  let words = splitWords(key)

  return secretWords.some(function(secret) containsRun(words, splitWords(secret)))
```
