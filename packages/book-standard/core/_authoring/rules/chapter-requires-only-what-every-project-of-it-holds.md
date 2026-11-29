---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: chapter}
with: []
tightens: null
---

Every **chapter**'s `requires` lists only **chapters** that every project holding it also holds, as a fact of its technology, beyond the **chapters** above it in the tree. Such a **chapter** is one it runs on or is run by, as the **language** of a **library** the **program** imports or the runtime of a **tool** the project runs, or one whose subject every project of the **chapter** has by the **chapter**'s own definitions, as every **program** that sends **webhooks** or calls a vendor's service opens connections across a **network**. The **format** of its **tool**'s own **settings** **file** is never such a **chapter**.

## Why

A chapter required for a convenience of words turns on, in every project that holds it, a chapter whose rules the project never chose, as the rules of a settings file's format would, and the reader of `chapter.yaml` cannot tell the technology's facts from the author's shortcuts; a rule that needs another chapter's words names that chapter in its `with`, which binds that rule alone.

## Examples

```yaml title="Avoid"
# implementations/@js-runtime/@bun/@bun-test/chapter.yaml
requires: [toml]                              # toml: the format of bunfig.toml
# implementations/@fastapi/chapter.yaml
requires: [pydantic, uvicorn, http, api, rest]   # rest: words its rules use
```

```yaml title="Prefer"
# implementations/@js-runtime/@bun/@bun-test/chapter.yaml: bun is its folder parent
requires: []
# implementations/@fastapi/chapter.yaml: an API framework, on its runtime and its imported library
requires: [pydantic, uvicorn, http, api]
# implementations/@fastapi/_code/rules/refused-input-answered-as-a-problem.md
#   with: [rest]
```
