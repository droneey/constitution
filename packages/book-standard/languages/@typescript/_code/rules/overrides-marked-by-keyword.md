---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: method}
with: []
tightens: override-marked-where-declared
---

In a **typed file**, every **method** that overrides one of its base **class** carries `override`.

## Why

An override without the keyword silently overrides nothing once its base method is renamed or removed, and a new method that overrides one by accident passes unnoticed.

## Examples

```ts title="Avoid"
// src/libs/csv/line-ending-normaliser.ts
export class LineEndingNormaliser extends Transform {
  _transform(chunk: Buffer, _encoding: BufferEncoding, callback: TransformCallback): void {
    this.push(chunk.toString('utf8').replaceAll('\r\n', '\n'));
    callback();
  }
}
```

```ts title="Prefer"
// src/libs/csv/line-ending-normaliser.ts
export class LineEndingNormaliser extends Transform {
  override _transform(chunk: Buffer, _encoding: BufferEncoding, callback: TransformCallback): void {
    this.push(chunk.toString('utf8').replaceAll('\r\n', '\n'));
    callback();
  }
}
```
