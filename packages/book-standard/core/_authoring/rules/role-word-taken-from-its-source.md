---
level: should
fact-type: term-defined-in-artefact
about:
  role: term
  concept: role-word
with: []
tightens: null
---

Every **role word** and **collection suffix** a **book** gives comes from its **source**:
the **language**, the **framework** or the **tool** that fixes the **unit**'s form,
the published work that names the role, or a **word** common across several ecosystems.
No **book** coins one, and where no **source** gives a **word**,
the **folder** alone marks the role.

## Why

A word a book coins is one no tool, framework or newcomer knows,
so it costs every project that holds the chapter a rule to learn and a check to keep.

## Examples

```yaml title="Avoid"
# core/_architecture/vocabulary.yaml
parameters:
- id: domain-service-name
  type: text
  default: '*.brain.*'
  tighten: null
```

```yaml title="Prefer"
# core/_architecture/vocabulary.yaml: the word domain-driven design gives the role
parameters:
- id: domain-service-name
  type: text
  default: '*.service.*'
  tighten: null
```
