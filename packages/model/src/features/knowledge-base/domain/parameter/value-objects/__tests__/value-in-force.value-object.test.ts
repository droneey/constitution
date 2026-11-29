import { describe, expect, it } from 'bun:test';

import { ChapterId } from '../../../shelf/value-objects';
import {
  bookIdOf,
  chapterOf,
  shelf,
  shelfWith,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { ConceptPlaces, Parameter, Setter } from '../parameter.value-object';
import type { Value } from '../value.value-object';
import { Tighten, ValueKind } from '../value.value-object';
import { checkOutranks, findValuesInForce } from '../value-in-force.value-object';

const numberOf = (number: number): Value => ({
  kind: ValueKind.Number,
  number,
});

const textOf = (text: string): Value => ({
  kind: ValueKind.Text,
  text,
});

const setterOf = (
  where: {
    book: string;
    chapter: string;
    holdsIn?: string[];
  },
  given: Value,
): Setter => ({
  book: bookIdOf(where.book),
  chapter: ChapterId.of(where.chapter),
  holdsIn: new Set(where.holdsIn ?? []),
  value: given,
});

const chaptersOf = (...chapters: readonly string[]): ReadonlySet<ChapterId> =>
  new Set(chapters.map(ChapterId.of));

const concepts: ConceptPlaces = {
  homes: new Map([
    [
      'test-file',
      ChapterId.of('core'),
    ],
    [
      'py-file',
      ChapterId.of('python'),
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
  fallback: numberOf(4),
  tighten: Tighten.Lower,
};

const factoryWord: Parameter = {
  fallback: textOf('create'),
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
      conditions: chaptersOf('typescript'),
      declared: chaptersOf('typescript'),
      inForce: [
        numberOf(2),
      ],
      parameter: maxLength,
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'typescript',
          },
          numberOf(2),
        ),
      ],
    },
    {
      condition: 'an ordered setter would loosen the default',
      conditions: chaptersOf('typescript'),
      declared: chaptersOf('typescript'),
      inForce: [
        numberOf(4),
      ],
      parameter: maxLength,
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'typescript',
          },
          numberOf(9),
        ),
      ],
    },
    {
      condition: 'the unit does not declare the setter’s chapter',
      conditions: chaptersOf('typescript'),
      declared: chaptersOf('typescript'),
      inForce: [
        numberOf(4),
      ],
      parameter: maxLength,
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'python',
          },
          numberOf(2),
        ),
      ],
    },
    {
      condition: 'read for a file that the setter’s place holds',
      conditions: chaptersOf('typescript'),
      declared: chaptersOf('typescript', 'python'),
      inForce: [
        numberOf(2),
      ],
      parameter: maxLength,
      path: 'c.py',
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'python',
            holdsIn: [
              'py-file',
            ],
          },
          numberOf(2),
        ),
      ],
    },
    {
      condition: 'read for a file outside the setter’s place',
      conditions: chaptersOf('typescript'),
      declared: chaptersOf('typescript', 'python'),
      inForce: [
        numberOf(4),
      ],
      parameter: maxLength,
      path: 'a.test.ts',
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'python',
            holdsIn: [
              'py-file',
            ],
          },
          numberOf(2),
        ),
      ],
    },
    {
      condition:
        'read for no file, the setter’s place names a concept of a chapter the reader holds',
      conditions: chaptersOf('python'),
      declared: chaptersOf('python', 'web'),
      inForce: [
        numberOf(3),
      ],
      parameter: maxLength,
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'web',
            holdsIn: [
              'py-file',
            ],
          },
          numberOf(3),
        ),
      ],
    },
    {
      condition: 'read for a file that only one of the setter’s places holds',
      conditions: chaptersOf('typescript'),
      declared: chaptersOf('typescript', 'python'),
      inForce: [
        numberOf(2),
      ],
      parameter: maxLength,
      path: 'c.py',
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'python',
            holdsIn: [
              'test-file',
              'py-file',
            ],
          },
          numberOf(2),
        ),
      ],
    },
    {
      condition: 'read for a file, the setter’s place names a concept no marker places',
      conditions: chaptersOf('typescript'),
      declared: chaptersOf('typescript', 'python'),
      inForce: [
        numberOf(4),
      ],
      parameter: maxLength,
      path: 'c.py',
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'python',
            holdsIn: [
              'nothing',
            ],
          },
          numberOf(2),
        ),
      ],
    },
    {
      condition:
        'read for no file, the setter’s place names a concept of core and one of a chapter the reader holds',
      conditions: chaptersOf('python'),
      declared: chaptersOf('python', 'web'),
      inForce: [
        numberOf(3),
      ],
      parameter: maxLength,
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'web',
            holdsIn: [
              'test-file',
              'py-file',
            ],
          },
          numberOf(3),
        ),
      ],
    },
    {
      condition: 'read for no file, the setter’s place names only core’s concepts and unknown ones',
      conditions: chaptersOf('typescript'),
      declared: chaptersOf('typescript', 'web'),
      inForce: [
        numberOf(4),
      ],
      parameter: maxLength,
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'web',
            holdsIn: [
              'test-file',
              'nothing',
            ],
          },
          numberOf(3),
        ),
      ],
    },
    {
      condition: 'an ordered parameter meets only values of another type',
      conditions: chaptersOf('typescript'),
      declared: chaptersOf('typescript'),
      inForce: [],
      parameter: {
        fallback: undefined,
        tighten: Tighten.Lower,
      },
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'typescript',
          },
          textOf('x'),
        ),
      ],
    },
    {
      condition: 'an unordered setter of a later layer meets one of an earlier layer',
      conditions: chaptersOf('typescript', 'web'),
      declared: chaptersOf('typescript', 'web'),
      inForce: [
        textOf('build'),
      ],
      parameter: factoryWord,
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'web',
          },
          textOf('make'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'typescript',
          },
          textOf('build'),
        ),
      ],
    },
    {
      condition: 'an unordered setter of a deeper folder meets its parent’s',
      conditions: chaptersOf('web-http'),
      declared: chaptersOf('web-http'),
      inForce: [
        textOf('new'),
      ],
      parameter: factoryWord,
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'web',
          },
          textOf('make'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'web-http',
          },
          textOf('new'),
        ),
      ],
    },
    {
      condition: 'an unordered setter of a deeper folder meets its declared parent’s',
      conditions: chaptersOf('web', 'web-http'),
      declared: chaptersOf('web', 'web-http'),
      inForce: [
        textOf('new'),
      ],
      parameter: factoryWord,
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'web',
          },
          textOf('make'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'web-http',
          },
          textOf('new'),
        ),
      ],
    },
    {
      condition: 'a book’s setter meets one of a book it requires',
      conditions: chaptersOf('typescript', 'web'),
      declared: chaptersOf('typescript', 'web'),
      inForce: [
        textOf('make'),
      ],
      parameter: factoryWord,
      setters: [
        setterOf(
          {
            book: 'acme',
            chapter: 'web',
          },
          textOf('make'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'typescript',
          },
          textOf('build'),
        ),
      ],
    },
    {
      condition: 'nothing ranks two unordered setters',
      conditions: chaptersOf('typescript', 'python'),
      declared: chaptersOf('typescript', 'python'),
      inForce: [
        textOf('a'),
        textOf('b'),
      ],
      parameter: factoryWord,
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'typescript',
          },
          textOf('a'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'python',
          },
          textOf('b'),
        ),
      ],
    },
    {
      condition: 'two setters nothing ranks give one value',
      conditions: chaptersOf('typescript', 'python'),
      declared: chaptersOf('typescript', 'python'),
      inForce: [
        textOf('a'),
      ],
      parameter: factoryWord,
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'typescript',
          },
          textOf('a'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'python',
          },
          textOf('a'),
        ),
      ],
    },
    {
      condition: 'nothing sets the value',
      conditions: chaptersOf('typescript'),
      declared: chaptersOf('typescript'),
      inForce: [
        textOf('create'),
      ],
      parameter: factoryWord,
      setters: [],
    },
    {
      condition: 'nothing sets a value whose default is null',
      conditions: chaptersOf('typescript'),
      declared: chaptersOf('typescript'),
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
    const looped = shelfWith({
      loop: chapterOf(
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
      conditions: chaptersOf('loop'),
      declared: chaptersOf('loop'),
      parameter: factoryWord,
      path: undefined,
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'loop',
          },
          textOf('make'),
        ),
      ],
    });

    // Assert
    expect(values).toStrictEqual([
      textOf('make'),
    ]);
  });
});

const rankedShelf = shelfWith({
  'web-low': chapterOf(
    0,
    [],
    [
      'web',
    ],
  ),
});

describe('checkOutranks', () => {
  it.each<{
    readonly a: Setter;
    readonly b: Setter;
    readonly condition: string;
    readonly outranks: boolean;
  }>([
    {
      a: setterOf(
        {
          book: 'acme',
          chapter: 'web',
        },
        textOf('a'),
      ),
      b: setterOf(
        {
          book: 'std',
          chapter: 'typescript',
        },
        textOf('b'),
      ),
      condition: 'its book requires the other’s',
      outranks: true,
    },
    {
      a: setterOf(
        {
          book: 'std',
          chapter: 'typescript',
        },
        textOf('a'),
      ),
      b: setterOf(
        {
          book: 'acme',
          chapter: 'web',
        },
        textOf('b'),
      ),
      condition: 'the other’s book requires its own',
      outranks: false,
    },
    {
      a: setterOf(
        {
          book: 'std',
          chapter: 'web-http',
        },
        textOf('a'),
      ),
      b: setterOf(
        {
          book: 'std',
          chapter: 'web',
        },
        textOf('b'),
      ),
      condition: 'its chapter lies under the other’s in one layer',
      outranks: true,
    },
    {
      a: setterOf(
        {
          book: 'std',
          chapter: 'web-low',
        },
        textOf('a'),
      ),
      b: setterOf(
        {
          book: 'std',
          chapter: 'web',
        },
        textOf('b'),
      ),
      condition: 'its chapter lies under the other’s of a later layer',
      outranks: false,
    },
  ])('should answer $outranks when $condition', ({ a, b, outranks }) => {
    // Act
    const answer = checkOutranks(rankedShelf, a, b);

    // Assert
    expect(answer).toBe(outranks);
  });
});
