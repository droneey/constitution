import { describe, expect, it } from 'bun:test';

import { ChapterId } from '../../../shelf/value-objects';
import {
  buildBookId,
  buildChapter,
  buildShelf,
  shelf,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { ConceptPlaces, Parameter, Setter } from '../parameter.value-object';
import type { Value } from '../value.value-object';
import { Tighten, ValueKind } from '../value.value-object';
import { checkSetterOutranks, findValuesInForce } from '../value-in-force.value-object';

const buildNumber = (number: number): Value => ({
  kind: ValueKind.Number,
  number,
});

const buildText = (text: string): Value => ({
  kind: ValueKind.Text,
  text,
});

const buildSetter = (
  where: {
    book: string;
    chapter: string;
    holdsIn?: string[];
  },
  given: Value,
): Setter => ({
  book: buildBookId(where.book),
  chapter: ChapterId.create(where.chapter),
  holdsIn: new Set(where.holdsIn ?? []),
  value: given,
});

const buildChapters = (...chapters: readonly string[]): ReadonlySet<ChapterId> =>
  new Set(chapters.map(ChapterId.create));

const concepts: ConceptPlaces = {
  homes: new Map([
    [
      'test-file',
      ChapterId.create('core'),
    ],
    [
      'py-file',
      ChapterId.create('python'),
    ],
  ]),
  places: new Map([
    [
      'test-file',
      new Set([
        'a.test.ts',
        'b_test.py',
      ]),
    ],
    [
      'py-file',
      new Set([
        'b_test.py',
        'c.py',
      ]),
    ],
  ]),
};

const maxLength: Parameter = {
  fallback: buildNumber(4),
  tighten: Tighten.Lower,
};

const factoryWord: Parameter = {
  fallback: buildText('create'),
  tighten: Tighten.Unordered,
};

const unsetWord: Parameter = {
  fallback: undefined,
  tighten: Tighten.Unordered,
};

describe('findValuesInForce', () => {
  it.each<{
    condition: string;
    conditions: ReadonlySet<ChapterId>;
    declared: ReadonlySet<ChapterId>;
    inForce: readonly Value[];
    parameter: Parameter;
    path?: string;
    setters: readonly Setter[];
  }>([
    {
      condition: 'an ordered setter the unit declares tightens the default',
      conditions: buildChapters('typescript'),
      declared: buildChapters('typescript'),
      inForce: [
        buildNumber(2),
      ],
      parameter: maxLength,
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'typescript',
          },
          buildNumber(2),
        ),
      ],
    },
    {
      condition: 'an ordered setter would loosen the default',
      conditions: buildChapters('typescript'),
      declared: buildChapters('typescript'),
      inForce: [
        buildNumber(4),
      ],
      parameter: maxLength,
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'typescript',
          },
          buildNumber(9),
        ),
      ],
    },
    {
      condition: 'the unit does not declare the setter’s chapter',
      conditions: buildChapters('typescript'),
      declared: buildChapters('typescript'),
      inForce: [
        buildNumber(4),
      ],
      parameter: maxLength,
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'python',
          },
          buildNumber(2),
        ),
      ],
    },
    {
      condition: 'read for a file that the setter’s place holds',
      conditions: buildChapters('typescript'),
      declared: buildChapters('typescript', 'python'),
      inForce: [
        buildNumber(2),
      ],
      parameter: maxLength,
      path: 'c.py',
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'python',
            holdsIn: [
              'py-file',
            ],
          },
          buildNumber(2),
        ),
      ],
    },
    {
      condition: 'read for a file outside the setter’s place',
      conditions: buildChapters('typescript'),
      declared: buildChapters('typescript', 'python'),
      inForce: [
        buildNumber(4),
      ],
      parameter: maxLength,
      path: 'a.test.ts',
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'python',
            holdsIn: [
              'py-file',
            ],
          },
          buildNumber(2),
        ),
      ],
    },
    {
      condition:
        'read for no file, the setter’s place names a concept of a chapter the reader holds',
      conditions: buildChapters('python'),
      declared: buildChapters('python', 'web'),
      inForce: [
        buildNumber(3),
      ],
      parameter: maxLength,
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'web',
            holdsIn: [
              'py-file',
            ],
          },
          buildNumber(3),
        ),
      ],
    },
    {
      condition: 'read for a file that only one of the setter’s places holds',
      conditions: buildChapters('typescript'),
      declared: buildChapters('typescript', 'python'),
      inForce: [
        buildNumber(2),
      ],
      parameter: maxLength,
      path: 'c.py',
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'python',
            holdsIn: [
              'test-file',
              'py-file',
            ],
          },
          buildNumber(2),
        ),
      ],
    },
    {
      condition: 'read for a file, the setter’s place names a concept no marker places',
      conditions: buildChapters('typescript'),
      declared: buildChapters('typescript', 'python'),
      inForce: [
        buildNumber(4),
      ],
      parameter: maxLength,
      path: 'c.py',
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'python',
            holdsIn: [
              'nothing',
            ],
          },
          buildNumber(2),
        ),
      ],
    },
    {
      condition:
        'read for no file, the setter’s place names a concept of core and one of a chapter the reader holds',
      conditions: buildChapters('python'),
      declared: buildChapters('python', 'web'),
      inForce: [
        buildNumber(3),
      ],
      parameter: maxLength,
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'web',
            holdsIn: [
              'test-file',
              'py-file',
            ],
          },
          buildNumber(3),
        ),
      ],
    },
    {
      condition: 'read for no file, the setter’s place names only core’s concepts and unknown ones',
      conditions: buildChapters('typescript'),
      declared: buildChapters('typescript', 'web'),
      inForce: [
        buildNumber(4),
      ],
      parameter: maxLength,
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'web',
            holdsIn: [
              'test-file',
              'nothing',
            ],
          },
          buildNumber(3),
        ),
      ],
    },
    {
      condition: 'an ordered parameter meets only values of another type',
      conditions: buildChapters('typescript'),
      declared: buildChapters('typescript'),
      inForce: [],
      parameter: {
        fallback: undefined,
        tighten: Tighten.Lower,
      },
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'typescript',
          },
          buildText('x'),
        ),
      ],
    },
    {
      condition: 'an unordered setter of a later layer meets one of an earlier layer',
      conditions: buildChapters('typescript', 'web'),
      declared: buildChapters('typescript', 'web'),
      inForce: [
        buildText('build'),
      ],
      parameter: factoryWord,
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'web',
          },
          buildText('make'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'typescript',
          },
          buildText('build'),
        ),
      ],
    },
    {
      condition: 'an unordered setter of a deeper folder meets its parent’s',
      conditions: buildChapters('web-http'),
      declared: buildChapters('web-http'),
      inForce: [
        buildText('new'),
      ],
      parameter: factoryWord,
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'web',
          },
          buildText('make'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'web-http',
          },
          buildText('new'),
        ),
      ],
    },
    {
      condition: 'an unordered setter of a deeper folder meets its declared parent’s',
      conditions: buildChapters('web', 'web-http'),
      declared: buildChapters('web', 'web-http'),
      inForce: [
        buildText('new'),
      ],
      parameter: factoryWord,
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'web',
          },
          buildText('make'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'web-http',
          },
          buildText('new'),
        ),
      ],
    },
    {
      condition: 'a book’s setter meets one of a book it requires',
      conditions: buildChapters('typescript', 'web'),
      declared: buildChapters('typescript', 'web'),
      inForce: [
        buildText('make'),
      ],
      parameter: factoryWord,
      setters: [
        buildSetter(
          {
            book: 'acme',
            chapter: 'web',
          },
          buildText('make'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'typescript',
          },
          buildText('build'),
        ),
      ],
    },
    {
      condition: 'nothing ranks two unordered setters',
      conditions: buildChapters('typescript', 'python'),
      declared: buildChapters('typescript', 'python'),
      inForce: [
        buildText('a'),
        buildText('b'),
      ],
      parameter: factoryWord,
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'typescript',
          },
          buildText('a'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'python',
          },
          buildText('b'),
        ),
      ],
    },
    {
      condition: 'two setters nothing ranks give one value',
      conditions: buildChapters('typescript', 'python'),
      declared: buildChapters('typescript', 'python'),
      inForce: [
        buildText('a'),
      ],
      parameter: factoryWord,
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'typescript',
          },
          buildText('a'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'python',
          },
          buildText('a'),
        ),
      ],
    },
    {
      condition: 'nothing sets the value',
      conditions: buildChapters('typescript'),
      declared: buildChapters('typescript'),
      inForce: [
        buildText('create'),
      ],
      parameter: factoryWord,
      setters: [],
    },
    {
      condition: 'nothing sets a value whose default is null',
      conditions: buildChapters('typescript'),
      declared: buildChapters('typescript'),
      inForce: [],
      parameter: unsetWord,
      setters: [],
    },
  ])(
    'should give the value in force when $condition',
    ({ conditions, declared, inForce, parameter, path, setters }) => {
      // Act
      const values = findValuesInForce(shelf, {
        concepts,
        conditions,
        declared,
        parameter,
        path,
        setters,
      });

      // Assert
      expect(values).toStrictEqual(inForce);
    },
  );
});

describe('findValuesInForce of a folder that is its own parent', () => {
  it('should give the value of its one setter', () => {
    // Arrange
    const looped = buildShelf({
      loop: buildChapter(
        1,
        [],
        [
          'loop',
        ],
      ),
    });

    // Act
    const values = findValuesInForce(looped, {
      concepts,
      conditions: buildChapters('loop'),
      declared: buildChapters('loop'),
      parameter: factoryWord,
      path: undefined,
      setters: [
        buildSetter(
          {
            book: 'std',
            chapter: 'loop',
          },
          buildText('make'),
        ),
      ],
    });

    // Assert
    expect(values).toStrictEqual([
      buildText('make'),
    ]);
  });
});

const rankedShelf = buildShelf({
  'web-low': buildChapter(
    0,
    [],
    [
      'web',
    ],
  ),
});

describe('checkSetterOutranks', () => {
  it.each<{
    readonly a: Setter;
    readonly b: Setter;
    readonly condition: string;
    readonly isOutranking: boolean;
  }>([
    {
      a: buildSetter(
        {
          book: 'acme',
          chapter: 'web',
        },
        buildText('a'),
      ),
      b: buildSetter(
        {
          book: 'std',
          chapter: 'typescript',
        },
        buildText('b'),
      ),
      condition: 'its book requires the other’s',
      isOutranking: true,
    },
    {
      a: buildSetter(
        {
          book: 'std',
          chapter: 'typescript',
        },
        buildText('a'),
      ),
      b: buildSetter(
        {
          book: 'acme',
          chapter: 'web',
        },
        buildText('b'),
      ),
      condition: 'the other’s book requires its own',
      isOutranking: false,
    },
    {
      a: buildSetter(
        {
          book: 'std',
          chapter: 'web-http',
        },
        buildText('a'),
      ),
      b: buildSetter(
        {
          book: 'std',
          chapter: 'web',
        },
        buildText('b'),
      ),
      condition: 'its chapter lies under the other’s in one layer',
      isOutranking: true,
    },
    {
      a: buildSetter(
        {
          book: 'std',
          chapter: 'web-low',
        },
        buildText('a'),
      ),
      b: buildSetter(
        {
          book: 'std',
          chapter: 'web',
        },
        buildText('b'),
      ),
      condition: 'its chapter lies under the other’s of a later layer',
      isOutranking: false,
    },
  ])('should answer $isOutranking when $condition', ({ a, b, isOutranking }) => {
    // Act
    const answer = checkSetterOutranks(rankedShelf, {
      setter: a,
      over: b,
    });

    // Assert
    expect(answer).toBe(isOutranking);
  });
});
