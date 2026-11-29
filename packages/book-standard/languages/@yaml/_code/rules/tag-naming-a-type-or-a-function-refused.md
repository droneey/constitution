---
level: must
fact-type: parse-parses-value
about: {role: from, concept: outside-input}
with: []
tightens: outside-input-never-rebuilt-as-objects
---

Every loader of **outside input** in YAML honours no tag naming a **type** or a **function** of the **program**'s **language**. It fails on the tag, or reads the tagged node as the plain data it holds, never building or calling what the tag names.

## Why

A loader that honours a tag naming a type or a function of the program's language builds the object or calls the function the sender names, which hands the sender the program.

## Examples

```ts title="Avoid"
// src/libs/yaml/parse-outside-yaml.ts
import { parse } from 'yaml';
import type { ScalarTag } from 'yaml';

const regexpTag: ScalarTag = {
  tag: '!regexp',
  identify: (value) => value instanceof RegExp,
  resolve: (source) => new RegExp(source),
};

export const parseOutsideYaml = (body: string): unknown =>
  parse(body, { schema: 'core', customTags: [regexpTag] });
```

```ts title="Prefer"
// src/libs/yaml/parse-outside-yaml.ts
import { parseDocument } from 'yaml';

/** @throws {OutsideYamlRefusedError} when the body is malformed or carries an unknown tag */
export const parseOutsideYaml = (body: string): unknown => {
  const document = parseDocument(body, { schema: 'core' });
  const [problem] = [...document.errors, ...document.warnings];
  if (problem !== undefined) {
    throw new OutsideYamlRefusedError(problem.code, { cause: problem });
  }
  return document.toJS({ maxAliasCount: 100 });
};
```
