import { describe, expect, it } from 'bun:test';

import { MarkerForm } from '../../../document/value-objects';
import { MarkerPattern } from '../marker-record.value-object';

describe('MarkerPattern.listTexts', () => {
  it('should list the query of a tree-sitter pattern, its grammars left out', () => {
    // Act
    const listed = MarkerPattern.listTexts({
      form: MarkerForm.TreeSitter,
      grammars: [
        'typescript',
      ],
      query: '(call)',
    });

    // Assert
    expect(listed).toStrictEqual([
      '(call)',
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly pattern: MarkerPattern | undefined;
  }>([
    {
      condition: 'it is an event of no name',
      pattern: {
        form: MarkerForm.Event,
        name: undefined,
      },
    },
    {
      condition: 'it is a regex of no text',
      pattern: {
        form: MarkerForm.Regex,
        regex: undefined,
      },
    },
    {
      condition: 'it is a tree-sitter form without a query',
      pattern: {
        form: MarkerForm.TreeSitter,
        grammars: [
          'typescript',
        ],
        query: undefined,
      },
    },
    {
      condition: 'there is no pattern',
      pattern: undefined,
    },
  ])('should list no text of a pattern when $condition', ({ pattern }) => {
    // Act
    const listed = MarkerPattern.listTexts(pattern);

    // Assert
    expect(listed).toStrictEqual([]);
  });
});

describe('MarkerPattern.listParameterReads', () => {
  it('should list no parameter whose read is split across two globs', () => {
    // Act
    const listed = MarkerPattern.listParameterReads({
      form: MarkerForm.Glob,
      globs: [
        `**/\${parameter.`,
        'ext}',
      ],
    });

    // Assert
    expect(listed).toStrictEqual(new Set());
  });
});
