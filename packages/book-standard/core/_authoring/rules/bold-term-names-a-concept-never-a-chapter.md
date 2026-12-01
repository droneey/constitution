---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: statement
with: []
tightens: null
---

Every bold **word** of a **statement** names a **concept**, never a **chapter**.

## Why

A chapter is a rule's condition, given by its path and its `with`, never a word of its statement, so a chapter's name set in bold reads as the rule's subject and sends the rule to that chapter, as a format's name on the wire read as that format's chapter, which governs only its own files, where the subject is the body of an answer, the contract's concept.

## Examples

```md title="Avoid"
<!-- capabilities/@contracts/@api/@rest/_code/rules/answer-top-level-is-an-object.md -->
Every REST **answer** whose body is **JSON** is an object at its top level.
```

```md title="Prefer"
<!-- capabilities/@contracts/@api/@rest/_code/rules/answer-top-level-is-an-object.md -->
Every **JSON body** of an **answer** is an object at its top level.
```
