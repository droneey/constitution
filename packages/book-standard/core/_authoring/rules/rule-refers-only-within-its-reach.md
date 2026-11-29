---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: rule}
with: []
tightens: null
---

Every **rule** and every **record** refers only to what lies within its **reach**. A **rule** refers by each **term** it uses, each **rule** it names or tightens and each imposed **name** of a **file** its **statement** writes, one a **tool**, a **language** or a standard reads by that **name**, which lies within its **reach** only where a **marker** within its **reach** marks it; a **record** refers by each bold **word** of its definition and by each field. A **record** that writes a **chapter** in its `with` lies within the **reach** only of a **rule** or a **record** whose own **chapter** or `with` holds that **chapter** too.

## Why

A rule or a record that names what its place does not see, such as a term, a rule it tightens or a file another chapter's tool reads, binds the chapter that holds it to a chapter or a slice its projects may lack and reads as nonsense where that one is absent: a tightened rule out of reach points at a rule the project may not follow, and an imposed name no marker in reach marks binds projects that never read such a file, where no marker finds it; a seam word, which exists only where its `with` chapters are declared, means nothing to a reader that holds without them.

## Examples

```md title="Avoid"
<!-- languages/@typescript/_code/rules/suppression-reason-follows-the-directive.md -->
Every **suppression**'s **reason** follows its directive, as biome-suppression-gives-its-reason-after-the-colon asks.
```

```md title="Prefer"
<!-- languages/@typescript/_code/rules/suppression-reason-follows-the-directive.md -->
Every **suppression**'s **reason** follows its directive.
```

```text title="Avoid"
languages/@typescript/_code/rules/suppression-reason-follows-the-colon.md
  tightens: biome-suppression-gives-its-reason-after-the-colon      a biome rule
core/_architecture/rules/root-configures-the-logger.md
  tightens: diagnostic-written-through-the-handles                  a rule of another slice
```

```text title="Prefer"
languages/@typescript/_code/rules/suppression-reason-follows-the-directive.md
  tightens: suppression-states-its-reason
```

```md title="Avoid"
<!-- capabilities/@workspace/_code/rules/workspace-lists-its-packages.md, with: [] -->
The root's `pyproject.toml` lists every **package** as a workspace member.
```

```md title="Prefer"
<!-- implementations/@uv/_code/rules/workspace-lists-its-packages.md, uv requires python -->
The root's `pyproject.toml` lists every **package** under `[tool.uv.workspace]`.
```

```yaml title="Avoid"
# capabilities/@presentation/vocabulary.yaml
- id: component
  definition: A **component** is a **react element** factory ...
```

```yaml title="Prefer"
# capabilities/@presentation/vocabulary.yaml
- id: component
  definition: A **component** is a **unit** that renders a part of a **screen** ...
# implementations/@react/markers.yaml
- id: component.react
  concept: component
```
