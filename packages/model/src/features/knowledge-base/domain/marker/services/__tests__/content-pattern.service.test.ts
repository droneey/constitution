import { describe, expect, it } from 'bun:test';

import { listTreeQueries } from '../content-pattern.service';
import { readMarkerBook } from './marker-book.fixtures';

describe('listTreeQueries', () => {
  it('should ask the query of each tree-sitter marker that writes grammars and a query, its parameters rendered', () => {
    // Arrange
    const { read, values } = readMarkerBook({
      core: `
        - id: spoon.call
          concept: spoon
          tree-sitter:
            grammars: [python]
            query: '((identifier) @name (#eq? @name "\${parameter.ext-word}"))'
          pos: [txt]
          neg: [x = 1]
        - { id: spoon.path, concept: spoon, glob: ["**/*.spn"] }
        - { id: spoon.bare, concept: spoon, tree-sitter: (call) }
        - { id: spoon.blank, concept: spoon, tree-sitter: { grammars: [python], query: "  " } }
        - { id: spoon.ghost, concept: spoon, tree-sitter: { grammars: [python], query: "\${parameter.ghost-word}" } }
        - { id: spoon.unformed, concept: spoon }
        - { id: spoon.grammarless, concept: spoon, tree-sitter: { grammars: [], query: (call) } }
        - { id: spoon.queryless, concept: spoon, tree-sitter: { grammars: [python] } }
      `,
    });

    // Act
    const queries = listTreeQueries(values, read.markers);

    // Assert
    expect(queries).toStrictEqual([
      {
        grammars: [
          'python',
        ],
        marker: 'spoon.call',
        negatives: [
          'x = 1',
        ],
        positives: [
          'txt',
        ],
        query: '((identifier) @name (#eq? @name "txt"))',
      },
    ]);
  });
});
