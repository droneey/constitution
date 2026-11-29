---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: rule}
with: []
tightens: null
---

Every **chapter** a **rule**'s `with` names is unrelated to the **rule**'s own **chapter** and to the others it names, and none is **core**. It neither requires one of them nor is required by it, nor lies above or under one in the tree, directly or through another.

## Why

A chapter already tightens what it requires or lies under with its own rules, and a chapter that requires or lies under the rule's own holds the rules that need them both, so such a `with` splits one chapter's rules over two places; a `with` that lists a chapter and one it already brings records one need twice and reads as a rule of more chapters than it needs, so its reader looks for a condition that is not there.

## Examples

```text title="Avoid"
implementations/@js-runtime/@bun/@bun-test/_code/rules/spec-run-by-the-bun-runtime.md   with: [bun]      bun-test lies under bun
implementations/@js-runtime/@bun/@bun-test/_code/rules/spec-reads-no-locale.md          with: [core]
```

```text title="Prefer"
implementations/@js-runtime/@bun/@bun-test/_code/rules/spec-run-by-the-bun-runtime.md   with: []
implementations/@vite/_code/rules/macros-expanded-by-the-lingui-plugin.md   with: [lingui]   unrelated to vite
```

```text title="Avoid"
implementations/@testing-library/_code/rules/spec-never-selects-from-the-document.md   with: [react, react-dom]
```

```text title="Prefer"
implementations/@testing-library/_code/rules/spec-never-selects-from-the-document.md   with: [react-dom]
```
