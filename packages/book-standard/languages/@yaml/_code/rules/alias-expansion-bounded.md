---
level: must
fact-type: parse-parses-value
about:
  role: from
  concept: outside-input
with: []
tightens: null
---

All **outside input** in YAML is loaded with its alias expansion bounded. Its loader caps the nodes its aliases stand for, counted whether it copies or shares the **value** each names, or refuses every alias.

## Why

A few lines of nested aliases expand into billions of nodes, so the memory a small file takes grows exponentially with its size and exhausts the reader though the file passed every size check, while a loader that shares what an alias names loads it small, and the work grows exponentially only when code walks or writes the value.

It builds on `outside-sized-work-memory-bounded`.

## Examples

```ts title="Avoid"
// src/libs/yaml/parse-outside-yaml.ts
export const parseOutsideYaml = (body: string): unknown => {
  const document = parseDocument(body, { schema: 'core' });
  const [problem] = [...document.errors, ...document.warnings];
  if (problem !== undefined) {
    throw new OutsideYamlRefusedError(problem.code, { cause: problem });
  }
  return document.toJS({ maxAliasCount: -1 });  // no bound on aliases
};
```

```ts title="Prefer"
// src/libs/yaml/parse-outside-yaml.ts
export const parseOutsideYaml = (body: string): unknown => {
  const document = parseDocument(body, { schema: 'core' });
  const [problem] = [...document.errors, ...document.warnings];
  if (problem !== undefined) {
    throw new OutsideYamlRefusedError(problem.code, { cause: problem });
  }
  return document.toJS({ maxAliasCount: 100 });
};
```
