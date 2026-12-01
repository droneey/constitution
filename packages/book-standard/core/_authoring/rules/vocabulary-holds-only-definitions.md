---
level: must
fact-type: rule-lies-in-artefact
about:
  role: container
  concept: concept
with: []
tightens: null
---

No **rule** or **obligation** lies in a `vocabulary.yaml`, in a **concept**'s definition, a fact type's reading or a **comment**. A default value written in a definition, a fact type's reading or a **comment**, such as a **folder**'s **name**, a suffix or a **name case**, is such an **obligation**; it is a **rule parameter**'s default. A house form of a **term** that no **rule** demands, such as the suffix that marks a kind of **file**, is held by a **marker**'s pattern.

## Why

An obligation placed in a definition is missed by every reader and tool that looks for rules among the rules, no chapter can set it otherwise and no override can name it; a breach of it reads as a thing outside the concept instead of a breach.

## Examples

```yaml title="Avoid"
# core/_code/vocabulary.yaml
- id: fixture
  definition: A **fixture** builds a valid **value** of a **type** for a **spec**, and every spec builds its values through one.
```

```yaml title="Prefer"
# core/_code/vocabulary.yaml
- id: fixture
  definition: A **fixture** builds a valid **value** of a **type** for a **spec**.
# core/_code/rules/spec-builds-its-values-through-a-fixture.md
#   Every **spec** builds its values through a **fixture**.
```

```yaml title="Avoid"
# core/_code/vocabulary.yaml
- id: error-suffix
  definition: The **error suffix** is the word that ends an error's name, by default `Error`.
```

```yaml title="Prefer"
# core/_code/vocabulary.yaml
- id: error-suffix
  definition: The **error suffix** is the word that ends an error's name.
parameters:
- id: error-suffix
  type: text
  default: Error
  tighten: null
```
