---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: program}
with: []
tightens: null
---

Every build of a Nest **program** keeps the **decorator** metadata Nest's injector reads, in the legacy **decorators** the **framework** requires. It sets `experimentalDecorators` and `emitDecoratorMetadata` in `tsconfig.json` and, where swc builds the **program**, `legacyDecorator` and `decoratorMetadata` in `.swcrc`.

## Why

Nest finds a provider by the type its constructor names, which only the legacy decorators' metadata carries, NestJS 12 among the versions that keep them; without it the injector passes `undefined` and the program fails at its first request.

## Examples

```json title="Avoid"
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "NodeNext",
    "strict": true
  }
}
```

```json title="Prefer"
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "NodeNext",
    "strict": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```
