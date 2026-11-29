---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: book}
with: []
tightens: null
---

Every **book**'s `requires` names, as `<book>/_<slice>`, each **slice** of another **book** whose **rules** or **records** its own **rules**, **records** or **preset entries** build on, and names that **book** bare where they use only its **chapter levels**' **records**.

## Why

A bare book brings only its chapter levels' shared records, so a book that tightens a slice's rule or uses a slice's words with the book named bare points out of its reach, and a book that uses the shared words with nothing named points out of its reach too.

## Examples

```yaml title="Avoid"
# book.yaml of a company's book whose markers mark core's suppression, a concept of the code slice
id: acme
version: 1.4.0
requires: [book-standard]
```

```yaml title="Prefer"
# book.yaml of a company's book whose markers mark core's suppression, a concept of the code slice
id: acme
version: 1.4.0
requires: [book-standard/_code]
# a book whose rules use only the standard shared words: requires: [book-standard]
```
