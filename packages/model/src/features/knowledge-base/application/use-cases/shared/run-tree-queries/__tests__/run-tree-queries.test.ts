import { describe, expect, it } from 'bun:test';

import { FixtureOutcome } from '../../../../../domain/marker/value-objects';
import { createSyntaxTreesFake } from '../../../../contracts/__tests__/syntax-trees.fake';
import { runTreeQueries } from '../run-tree-queries';

describe('runTreeQueries', () => {
  it('should run each query through the port in its grammars, by its marker', () => {
    // Arrange
    const syntaxTrees = createSyntaxTreesFake([
      {
        grammar: 'python',
        marks: new Map([
          [
            '(comment)',
            new Set([
              '# a',
            ]),
          ],
        ]),
        syntaxErrors: new Map(),
      },
    ]);

    // Act
    const runs = runTreeQueries(
      syntaxTrees,
      [
        {
          grammars: [
            'python',
          ],
          marker: 'mark/code.header',
          negatives: [],
          positives: [
            '# a',
            'a = 1',
          ],
          query: '(comment)',
        },
      ],
      new Map([
        [
          'python',
          {
            wasm: new Uint8Array(),
          },
        ],
      ]),
    );

    // Assert
    expect(runs).toStrictEqual(
      new Map([
        [
          'mark/code.header',
          {
            missingGrammars: [],
            negatives: [],
            positives: [
              FixtureOutcome.Marked,
              FixtureOutcome.Unmarked,
            ],
          },
        ],
      ]),
    );
  });
});
