import { describe, expect, it } from 'bun:test';

import {
  MarkerForm,
  MarkNamespace,
  writeMarkOpening,
  writeVariable,
} from '../../../document/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { MarkerPattern, MarkerRecord } from '../marker-record.value-object';

const buildMarker = (pattern: MarkerPattern | undefined): MarkerRecord => ({
  concept: 'spoon',
  fixtureCounts: {
    negatives: 0,
    positives: 0,
  },
  host: undefined,
  id: 'spoon.path',
  negatives: [],
  pattern,
  place: {
    chapter: ChapterId.create('python'),
    slice: undefined,
  },
  positives: [],
  with: [],
});

describe('MarkerRecord.checkIsContent', () => {
  it.each<{
    readonly condition: string;
    readonly isContent: boolean;
    readonly pattern: MarkerPattern | undefined;
  }>([
    {
      condition: 'its pattern is a regex',
      isContent: true,
      pattern: {
        form: MarkerForm.Regex,
        regex: 'spoon',
      },
    },
    {
      condition: 'its pattern is a tree-sitter query',
      isContent: true,
      pattern: {
        form: MarkerForm.TreeSitter,
        grammars: [
          'python',
        ],
        query: '(identifier) @spoon',
      },
    },
    {
      condition: 'its pattern is a glob',
      isContent: false,
      pattern: {
        form: MarkerForm.Glob,
        globs: [
          '*.spoon',
        ],
      },
    },
    {
      condition: 'it has no pattern',
      isContent: false,
      pattern: undefined,
    },
  ])('should answer $isContent when $condition', ({ isContent, pattern }) => {
    // Act
    const answer = MarkerRecord.checkIsContent(buildMarker(pattern));

    // Assert
    expect(answer).toBe(isContent);
  });
});

describe('MarkerPattern.listTexts', () => {
  it.each<{
    readonly condition: string;
    readonly pattern: MarkerPattern | undefined;
    readonly texts: readonly string[];
  }>([
    {
      condition: 'it is an event',
      pattern: {
        form: MarkerForm.Event,
        name: 'save',
      },
      texts: [
        'save',
      ],
    },
    {
      condition: 'it is an event of no name',
      pattern: {
        form: MarkerForm.Event,
        name: undefined,
      },
      texts: [],
    },
    {
      condition: 'it is a regex of no text',
      pattern: {
        form: MarkerForm.Regex,
        regex: undefined,
      },
      texts: [],
    },
    {
      condition: 'it is a glob',
      pattern: {
        form: MarkerForm.Glob,
        globs: [
          'src/*/',
          '!src/old/',
        ],
      },
      texts: [
        'src/*/',
        '!src/old/',
      ],
    },
    {
      condition: 'it is a regex',
      pattern: {
        form: MarkerForm.Regex,
        regex: 'x+',
      },
      texts: [
        'x+',
      ],
    },
    {
      condition: 'it is a tree-sitter query, its grammars left out',
      pattern: {
        form: MarkerForm.TreeSitter,
        grammars: [
          'typescript',
        ],
        query: '(call)',
      },
      texts: [
        '(call)',
      ],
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
      texts: [],
    },
    {
      condition: 'there is no pattern',
      pattern: undefined,
      texts: [],
    },
  ])('should list the texts $texts of a pattern when $condition', ({ pattern, texts }) => {
    // Act
    const listed = MarkerPattern.listTexts(pattern);

    // Assert
    expect(listed).toStrictEqual(texts);
  });
});

describe('MarkerPattern.listParameterReads', () => {
  it.each<{
    readonly condition: string;
    readonly globs: readonly string[];
    readonly reads: ReadonlySet<string>;
  }>([
    {
      condition: 'its globs read them',
      globs: [
        `**/*.${writeVariable('parameter.ext')}`,
        `src/${writeVariable('parameter.folder')}/**`,
      ],
      reads: new Set([
        'ext',
        'folder',
      ]),
    },
    {
      condition: 'a read is split across two of its globs',
      globs: [
        `**/${writeMarkOpening(MarkNamespace.Parameter)}`,
        'ext}',
      ],
      reads: new Set(),
    },
  ])('should list each parameter a pattern reads when $condition', ({ globs, reads }) => {
    // Act
    const listed = MarkerPattern.listParameterReads({
      form: MarkerForm.Glob,
      globs,
    });

    // Assert
    expect(listed).toStrictEqual(reads);
  });
});
