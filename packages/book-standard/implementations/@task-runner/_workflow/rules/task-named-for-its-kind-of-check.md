---
level: should
fact-type: artefact-named-after-artefact
about: {role: named, concept: runner-task}
with: []
tightens: null
---

Every check or fix **runner task** run alone is named for its **kind of check**, never for a **tool** or a **language**. It is `check:<kind>` or `fix:<kind>`, its kind's one **runner task**: every **tool** of that kind runs in its check **runner task**, and every one that fixes runs in its fix **runner task**.

## Why

A task named for its tool or its language splits one kind of check across tasks a reader has to know by heart, and a project that swaps a tool or adds a language renames its tasks. A second task of one kind makes a reader run both to know whether the kind passes, and a tool added in a task of its own is missed by whoever runs the one they know. A task named for its kind, one for each kind, says what fails, a broken rule or a file left unformatted, whatever runs it.

## Examples

```json title="Avoid"
{
  "scripts": {
    "check:biome": "biome check --formatter-enabled=false --error-on-warnings",
    "check:toml": "tombi lint"
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "check:lint": "biome check --formatter-enabled=false --error-on-warnings && tombi lint"
  }
}
```

```json title="Avoid"
{
  "scripts": {
    "check:format": "biome format",
    "check:format-toml": "tombi format --check"
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "check:format": "biome format && tombi format --check"
  }
}
```
