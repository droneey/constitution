import { describe, expect, it } from 'bun:test';

import { BookLiterals } from '../book-literals.value-object';
import { buildMarker, contentsLiterals } from './book-contents.fixtures';

describe('BookLiterals.listParameterValues', () => {
  it.each<{
    readonly condition: string;
    readonly chapters: readonly string[];
    readonly isScalar: boolean;
    readonly parameter: string;
    readonly settings: readonly unknown[];
  }>([
    {
      condition: 'chapters that set it are held, one unknown',
      chapters: [
        'core',
        'react',
        'ghost',
      ],
      isScalar: false,
      parameter: 'ext',
      settings: [
        'ts',
        'js',
        'tsx',
        undefined,
      ],
    },
    {
      condition: 'a list is read item by item',
      chapters: [],
      isScalar: false,
      parameter: 'words',
      settings: [
        'a',
        'b',
      ],
    },
    {
      condition: 'only scalars count, so a list is one setting',
      chapters: [],
      isScalar: true,
      parameter: 'words',
      settings: [
        [
          'a',
          'b',
        ],
      ],
    },
    {
      condition: 'the parameter is unknown',
      chapters: [
        'core',
      ],
      isScalar: false,
      parameter: 'ghost',
      settings: [
        undefined,
        undefined,
      ],
    },
  ])(
    'should list the default and the settings $settings of $parameter when $condition',
    ({ chapters, isScalar, parameter, settings }) => {
      // Act
      const listed = BookLiterals.listParameterValues(contentsLiterals, {
        chapters,
        isScalar,
        parameter,
      });

      // Assert
      expect(listed).toStrictEqual(settings);
    },
  );
});

describe('BookLiterals.listParameterWords', () => {
  it('should list the distinct texts a parameter is set to, trimmed, none blank', () => {
    // Act
    const words = BookLiterals.listParameterWords(contentsLiterals, 'pad', {
      chapters: [],
      isScalar: false,
    });

    // Assert
    expect(words).toStrictEqual(
      new Set([
        'tab',
      ]),
    );
  });
});

describe('BookLiterals.listParameterSubjects', () => {
  it('should hold each parameter read by the concepts whose rules and markers read it', () => {
    // Act
    const subjects = BookLiterals.listParameterSubjects(contentsLiterals);

    // Assert
    expect(subjects).toStrictEqual(
      new Map([
        [
          'width',
          new Set([
            'code',
          ]),
        ],
        [
          'folder',
          new Set([
            'module',
          ]),
        ],
        [
          'words',
          new Set([
            'layer',
          ]),
        ],
        [
          'ext',
          new Set([
            'code',
          ]),
        ],
      ]),
    );
  });
});

describe('BookLiterals.listParameterSubjects of a marker of no concept', () => {
  it('should hold no parameter that only a marker of no concept reads', () => {
    // Arrange
    const literals = {
      ...contentsLiterals,
      markers: [
        {
          ...buildMarker('layer.words'),
          concept: undefined,
        },
      ],
      rules: [],
    };

    // Act
    const subjects = BookLiterals.listParameterSubjects(literals);

    // Assert
    expect(subjects).toStrictEqual(new Map());
  });
});

describe('BookLiterals.listNameParameters', () => {
  it('should list the parameters the glob markers read', () => {
    // Act
    const parameters = BookLiterals.listNameParameters(contentsLiterals);

    // Assert
    expect(parameters).toStrictEqual(
      new Set([
        'folder',
        'words',
      ]),
    );
  });
});
