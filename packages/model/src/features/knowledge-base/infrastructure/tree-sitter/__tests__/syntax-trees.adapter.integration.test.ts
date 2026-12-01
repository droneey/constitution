import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { afterAll, describe, expect, it } from 'bun:test';

import { runSyntaxTreesSuite } from '../../../application/contracts/__tests__/syntax-trees.suite';
import { createSyntaxTrees } from '../syntax-trees.adapter';

const grammarFolder = dirname(
  Bun.resolveSync('tree-sitter-typescript/package.json', import.meta.dir),
);

const grammars: ReadonlyMap<string, Uint8Array> = new Map([
  [
    'typescript',
    new Uint8Array(readFileSync(join(grammarFolder, 'tree-sitter-typescript.wasm'))),
  ],
]);

const trees = await createSyntaxTrees(grammars);

afterAll(() => {
  trees.release();
});

runSyntaxTreesSuite({
  name: 'the web-tree-sitter adapter',
  buildTrees: () => trees,
});

describe('createSyntaxTrees', () => {
  it('should read no text once its parser is released', async () => {
    // Arrange
    const released = await createSyntaxTrees(grammars);

    released.release();

    // Act
    const read = (): unknown =>
      released.read({
        grammar: 'typescript',
        queries: [
          '(identifier) @id',
        ],
        texts: [
          'const a = 1;',
        ],
      });

    // Assert
    expect(read).toThrow(WebAssembly.RuntimeError);
  });
});
