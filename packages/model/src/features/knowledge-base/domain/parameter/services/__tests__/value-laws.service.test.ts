import { describe, expect, it } from 'bun:test';

import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  conceptOf,
  mapOf,
  readBookOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { DeclarationFields } from '../../../book/value-objects/__tests__/std-book.fixtures';
import {
  chapterOf,
  declarationOf,
  markersOf,
  readStdWith,
  setOf,
  vocabularyOf,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { Contents } from '../../../contents/value-objects';
import { BookValues, createBookContents } from '../../../contents/value-objects';
import { contentsOf, recordsOf } from '../../../contents/value-objects/__tests__/contents.fixtures';
import { readDeclaredBooks } from '../../../declaration/services';
import { Declaration } from '../../../declaration/value-objects';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { RuleFacts } from '../../../rule/value-objects';
import { Level } from '../../../rule/value-objects';
import type { Requirement } from '../../../shelf/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import {
  bookIdOf,
  requirementOf,
  chapterOf as shelfChapterOf,
  shelfWith,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { Parameter, Setter, Value } from '../../value-objects';
import { Tighten, ValueKind } from '../../value-objects';
import {
  listClashFindings,
  listReaders,
  listUnsetFindings,
  listWithoutEffectFindings,
} from '../value-laws.service';

type DeclaredReading = Parameters<typeof listUnsetFindings>[1];

const rubyFiles = (sets: Readonly<Record<string, YamlValue>>): BookFilesOf => ({
  'languages/@ruby/chapter.yaml': chapterOf(sets),
  'languages/@ruby/markers.yaml': markersOf([
    mapOf({
      concept: 'gem',
      glob: [
        '**/*.rb',
      ],
      id: 'gem.path',
      neg: [
        'src/a.py',
      ],
      pos: [
        'src/a.rb',
      ],
    }),
  ]),
  'languages/@ruby/vocabulary.yaml': vocabularyOf({
    concepts: [
      conceptOf({
        id: 'gem',
        kindOf: 'code',
        definition: 'A **gem** is **code** in Ruby.',
      }),
    ],
  }),
});

const djangoFiles = (sets: Readonly<Record<string, YamlValue>>): BookFilesOf => ({
  'implementations/@django/chapter.yaml': chapterOf(sets, [
    'python',
  ]),
  'implementations/@django/markers.yaml': markersOf(),
  'implementations/@django/vocabulary.yaml': vocabularyOf({}),
});

const packOf = (
  id: string,
  sets: Readonly<Record<string, YamlValue>>,
  requires: readonly string[],
): ReadBook =>
  readBookOf(id, {
    'book.yaml': {
      yaml: mapOf({
        id,
        requires: [
          ...requires,
        ],
      }),
    },
    'core/chapter.yaml': chapterOf(sets),
    'core/markers.yaml': markersOf(),
    'core/vocabulary.yaml': vocabularyOf({}),
  });

const bookContentsOf = (read: ReadBook): Contents =>
  createBookContents(read, {
    references: [],
    values: BookValues.create(read),
  });

const declaredOf = (
  fields: DeclarationFields,
  library: readonly ReadBook[],
): {
  readonly contents: Contents;
  readonly reading: DeclaredReading;
} => {
  const record = declarationOf(fields);

  return {
    contents: readDeclaredBooks(record, library).contents,
    reading: {
      declaration: Declaration.create(record),
      name: record.name,
      readers: [
        new Set(),
      ],
    },
  };
};

const twiceLooseContents = contentsOf({
  parameters: new Map([
    [
      'max-lines',
      {
        fallback: {
          kind: ValueKind.Number,
          number: 100,
        },
        tighten: Tighten.Lower,
      },
    ],
  ]),
  settings: new Map([
    [
      'max-lines',
      [
        {
          book: undefined,
          chapter: ChapterId.of('python'),
          holdsIn: new Set(),
          value: {
            kind: ValueKind.Number,
            number: 150,
          },
        },
        {
          book: undefined,
          chapter: ChapterId.of('python'),
          holdsIn: new Set(),
          value: {
            kind: ValueKind.Number,
            number: 120,
          },
        },
      ],
    ],
  ]),
});

const unionContents = contentsOf({
  parameters: new Map([
    [
      'ignored',
      {
        fallback: {
          items: [
            'a',
            'c',
          ],
          kind: ValueKind.List,
        },
        tighten: Tighten.Superset,
      },
    ],
  ]),
  settings: new Map([
    [
      'ignored',
      [
        {
          book: undefined,
          chapter: ChapterId.of('core'),
          holdsIn: new Set(),
          value: {
            items: [
              'b',
            ],
            kind: ValueKind.List,
          },
        },
        {
          book: undefined,
          chapter: ChapterId.of('core'),
          holdsIn: new Set(),
          value: {
            items: [
              'd',
            ],
            kind: ValueKind.List,
          },
        },
        {
          book: undefined,
          chapter: ChapterId.of('python'),
          holdsIn: new Set(),
          value: {
            items: [
              'a',
              'b',
            ],
            kind: ValueKind.List,
          },
        },
      ],
    ],
  ]),
});

const numberOf = (number: number): Value => ({
  kind: ValueKind.Number,
  number,
});

const listOf = (...items: string[]): Value => ({
  items,
  kind: ValueKind.List,
});

const textOf = (text: string): Value => ({
  kind: ValueKind.Text,
  text,
});

const setterOf = (
  where: {
    readonly book?: string;
    readonly chapter: string;
    readonly holdsIn?: readonly string[];
  },
  given: Value,
): Setter => ({
  book: where.book === undefined ? undefined : bookIdOf(where.book),
  chapter: ChapterId.of(where.chapter),
  holdsIn: new Set(where.holdsIn ?? []),
  value: given,
});

const lowerLines: Parameter = {
  fallback: numberOf(100),
  tighten: Tighten.Lower,
};

const unionWords: Parameter = {
  fallback: undefined,
  tighten: Tighten.Superset,
};

const settingsOf = (parameter: Parameter, setters: readonly Setter[]): Contents =>
  contentsOf({
    parameters: new Map([
      [
        'p',
        parameter,
      ],
    ]),
    settings: new Map([
      [
        'p',
        setters,
      ],
    ]),
  });

describe('listWithoutEffectFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly parameter: string;
  }>([
    {
      condition: 'django sets a lower-is-stricter number above the one python sets',
      found: [
        [
          FindingCode.SetWithoutEffect,
          'django',
          'max-lines',
          'python',
        ],
      ],
      parameter: 'max-lines',
    },
    {
      condition: 'django sets a number no default or setting of python stands beside',
      found: [],
      parameter: 'owed-limit',
    },
    {
      condition: 'the parameter is unordered',
      found: [],
      parameter: 'suffix-word',
    },
    {
      condition: 'no chapter sets the parameter',
      found: [],
      parameter: 'ghost-word',
    },
  ])(
    'should find each setting looser than what it joins when $condition',
    ({ found, parameter }) => {
      // Arrange
      const contents = bookContentsOf(
        readStdWith({
          ...djangoFiles({
            'max-lines': setOf(60, [
              'module',
            ]),
            'owed-limit': setOf(3, [
              'module',
            ]),
            'suffix-word': setOf('Dj'),
          }),
          'languages/@python/chapter.yaml': chapterOf({
            'max-lines': setOf(50, [
              'module',
            ]),
            'suffix-word': setOf('Exc', [
              'module',
            ]),
          }),
        }),
      );

      // Act
      const findings = listWithoutEffectFindings(contents, parameter);

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );

  it('should find a chapter setting looser than the default', () => {
    // Arrange
    const contents = bookContentsOf(
      readStdWith({
        'languages/@python/chapter.yaml': chapterOf({
          'max-lines': setOf(150, [
            'module',
          ]),
        }),
      }),
    );

    // Act
    const findings = listWithoutEffectFindings(contents, 'max-lines');

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.SetWithoutEffect,
        'python',
        'max-lines',
        FindingReason.Default,
      ],
    ]);
  });

  it('should find nothing when a narrower setting meets a wider one', () => {
    // Arrange
    const contents = bookContentsOf(
      readStdWith({
        ...djangoFiles({
          'max-lines': setOf(40),
        }),
        'languages/@python/chapter.yaml': chapterOf({
          'max-lines': setOf(45, [
            'module',
          ]),
        }),
      }),
    );

    // Act
    const findings = listWithoutEffectFindings(contents, 'max-lines');

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it('should find a chapter once when two of its settings are each looser than the default', () => {
    // Act
    const findings = listWithoutEffectFindings(twiceLooseContents, 'max-lines');

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.SetWithoutEffect,
        detail: [
          'max-lines',
          FindingReason.Default,
        ],
        family: LawFamily.Values,
        subject: 'python',
      },
    ]);
  });

  it('should name every value a setting is weighed against when no one of them alone leaves it nothing to add', () => {
    // Act
    const findings = listWithoutEffectFindings(unionContents, 'ignored');

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.SetWithoutEffect,
        'python',
        'ignored',
        FindingReason.Default,
        'core',
        'core',
      ],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly parameter: Parameter;
    readonly setters: readonly Setter[];
  }>([
    {
      condition: 'a stricter setting of a chapter it requires holds in a narrower place',
      found: [],
      parameter: lowerLines,
      setters: [
        setterOf(
          {
            chapter: 'react',
          },
          numberOf(50),
        ),
        setterOf(
          {
            chapter: 'typescript',
            holdsIn: [
              'module',
            ],
          },
          numberOf(45),
        ),
      ],
    },
    {
      condition: 'a stricter setting of a chapter it requires holds in another place',
      found: [],
      parameter: lowerLines,
      setters: [
        setterOf(
          {
            chapter: 'react',
            holdsIn: [
              'module',
            ],
          },
          numberOf(50),
        ),
        setterOf(
          {
            chapter: 'typescript',
            holdsIn: [
              'gem',
            ],
          },
          numberOf(45),
        ),
      ],
    },
    {
      condition: 'a stricter setting of a chapter it requires holds in its place and one more',
      found: [
        [
          FindingCode.SetWithoutEffect,
          'react',
          'p',
          'typescript',
        ],
      ],
      parameter: lowerLines,
      setters: [
        setterOf(
          {
            chapter: 'react',
            holdsIn: [
              'module',
            ],
          },
          numberOf(50),
        ),
        setterOf(
          {
            chapter: 'typescript',
            holdsIn: [
              'module',
              'gem',
            ],
          },
          numberOf(45),
        ),
      ],
    },
    {
      condition: 'a stricter setting of a chapter it requires holds in only one of its places',
      found: [],
      parameter: lowerLines,
      setters: [
        setterOf(
          {
            chapter: 'react',
            holdsIn: [
              'module',
              'gem',
            ],
          },
          numberOf(50),
        ),
        setterOf(
          {
            chapter: 'typescript',
            holdsIn: [
              'module',
            ],
          },
          numberOf(45),
        ),
      ],
    },
    {
      condition: 'a stricter setting of core holds in another place',
      found: [
        [
          FindingCode.SetWithoutEffect,
          'python',
          'p',
          'core',
        ],
      ],
      parameter: lowerLines,
      setters: [
        setterOf(
          {
            chapter: 'core',
            holdsIn: [
              'gem',
            ],
          },
          numberOf(45),
        ),
        setterOf(
          {
            chapter: 'python',
            holdsIn: [
              'module',
            ],
          },
          numberOf(50),
        ),
      ],
    },
    {
      condition: 'the first value it is weighed against is its own and a later one is stricter',
      found: [
        [
          FindingCode.SetWithoutEffect,
          'react',
          'p',
          'typescript',
        ],
      ],
      parameter: lowerLines,
      setters: [
        setterOf(
          {
            chapter: 'react',
          },
          numberOf(50),
        ),
        setterOf(
          {
            chapter: 'typescript',
          },
          numberOf(45),
        ),
        setterOf(
          {
            chapter: 'javascript',
          },
          numberOf(50),
        ),
      ],
    },
    {
      condition: 'the chapters it is weighed against are set out of code-point order',
      found: [
        [
          FindingCode.SetWithoutEffect,
          'react',
          'p',
          'javascript',
          'typescript',
        ],
      ],
      parameter: unionWords,
      setters: [
        setterOf(
          {
            chapter: 'react',
          },
          listOf('a', 'b'),
        ),
        setterOf(
          {
            chapter: 'typescript',
          },
          listOf('a', 'c'),
        ),
        setterOf(
          {
            chapter: 'javascript',
          },
          listOf('b', 'd'),
        ),
      ],
    },
    {
      condition: 'core sets a value of another kind beside the chapters it is weighed against',
      found: [
        [
          FindingCode.SetWithoutEffect,
          'react',
          'p',
          'javascript',
          'typescript',
        ],
      ],
      parameter: unionWords,
      setters: [
        setterOf(
          {
            chapter: 'core',
          },
          numberOf(7),
        ),
        setterOf(
          {
            chapter: 'react',
          },
          listOf('a', 'b'),
        ),
        setterOf(
          {
            chapter: 'javascript',
          },
          listOf('b', 'd'),
        ),
        setterOf(
          {
            chapter: 'typescript',
          },
          listOf('a', 'c'),
        ),
      ],
    },
    {
      condition: 'an unordered list holds more words than the default',
      found: [],
      parameter: {
        fallback: listOf('a', 'b'),
        tighten: Tighten.Unordered,
      },
      setters: [
        setterOf(
          {
            chapter: 'python',
          },
          listOf('a', 'b', 'c'),
        ),
      ],
    },
  ])(
    'should find each setting a value it joins leaves nothing to add when $condition',
    ({ found, parameter, setters }) => {
      // Arrange
      const contents = settingsOf(parameter, setters);

      // Act
      const findings = listWithoutEffectFindings(contents, 'p');

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );

  it('should find nothing when no book declares the parameter', () => {
    // Act
    const findings = listWithoutEffectFindings(contentsOf({}), 'p');

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

const placedShelf = shelfWith({
  api: shelfChapterOf(1),
  'loop-a': shelfChapterOf(
    1,
    [],
    [
      'loop-a',
    ],
  ),
  'loop-b': shelfChapterOf(
    1,
    [],
    [
      'loop-b',
    ],
  ),
});

const clashReadingOf = (chapters: readonly string[]): DeclaredReading => ({
  declaration: {
    books: [
      requirementOf('std'),
    ],
    chapters: new Set(chapters.map(ChapterId.of)),
    lowered: [],
    off: [],
  },
  name: 'd',
  readers: [
    new Set(),
  ],
});

const wordsContentsOf = (setters: readonly Setter[]): Contents => ({
  ...settingsOf(
    {
      fallback: undefined,
      tighten: Tighten.Unordered,
    },
    setters,
  ),
  shelf: placedShelf,
});

describe('listClashFindings', () => {
  it('should find two books that set one unordered value apart, neither outranking the other', () => {
    // Arrange
    const { contents, reading } = declaredOf(
      {
        books: [
          requirementOf('corp'),
          requirementOf('rival'),
        ],
      },
      [
        readStdWith(),
        packOf(
          'corp',
          {
            'std/suffix-word': setOf('Fault'),
          },
          [
            'std',
          ],
        ),
        packOf(
          'rival',
          {
            'std/suffix-word': setOf('Fiasco'),
          },
          [
            'std',
          ],
        ),
      ],
    );

    // Act
    const findings = listClashFindings(contents, 'std/suffix-word', reading);

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.SetClash,
        'std/suffix-word',
        'd',
      ],
    ]);
  });

  it('should find no clash when a book that requires both settles them', () => {
    // Arrange
    const { contents, reading } = declaredOf(
      {
        books: [
          requirementOf('corp'),
          requirementOf('rival'),
          requirementOf('acme'),
        ],
      },
      [
        readStdWith(),
        packOf(
          'corp',
          {
            'std/suffix-word': setOf('Fault'),
          },
          [
            'std',
          ],
        ),
        packOf(
          'rival',
          {
            'std/suffix-word': setOf('Fiasco'),
          },
          [
            'std',
          ],
        ),
        packOf(
          'acme',
          {
            'std/suffix-word': setOf('Failure'),
          },
          [
            'corp',
            'rival',
          ],
        ),
      ],
    );

    // Act
    const findings = listClashFindings(contents, 'std/suffix-word', reading);

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it.each<{
    readonly chapters: readonly string[];
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly ruby: readonly string[];
  }>([
    {
      chapters: [
        'python',
        'ruby',
      ],
      condition: "ruby sets it in code, which python's module is a kind of",
      found: [
        [
          FindingCode.SetClash,
          'std/suffix-word',
          'd',
        ],
      ],
      ruby: [
        'code',
      ],
    },
    {
      chapters: [
        'python',
        'ruby',
      ],
      condition: "ruby sets it in gem, which no path of python's module holds",
      found: [],
      ruby: [
        'gem',
      ],
    },
    {
      chapters: [
        'python',
        'ruby',
        'django',
      ],
      condition: 'django, declared beside both, sets its own',
      found: [],
      ruby: [
        'code',
      ],
    },
  ])('should find a clash of two languages when $condition', ({ chapters, found, ruby }) => {
    // Arrange
    const { contents, reading } = declaredOf(
      {
        books: [
          requirementOf('std'),
        ],
        chapters: [
          ...chapters,
        ],
      },
      [
        readStdWith({
          ...djangoFiles({
            'suffix-word': setOf('Dj'),
          }),
          ...rubyFiles({
            'suffix-word': setOf('Rb', ruby),
          }),
        }),
      ],
    );

    // Act
    const findings = listClashFindings(contents, 'std/suffix-word', reading);

    // Assert
    expect(readMeanings(findings)).toStrictEqual(found);
  });

  it('should find a clash of two languages whose concepts lie at one path', () => {
    // Arrange
    const { contents, reading } = declaredOf(
      {
        books: [
          requirementOf('std'),
        ],
        chapters: [
          'python',
          'ruby',
        ],
      },
      [
        readStdWith(
          rubyFiles({
            'suffix-word': setOf('Rb', [
              'gem',
            ]),
          }),
        ),
      ],
    );
    const placed: Contents = {
      ...contents,
      homes: {
        ...contents.homes,
        places: new Map([
          [
            'std/gem',
            new Set([
              'src/a.rbpy',
            ]),
          ],
          [
            'std/module',
            new Set([
              'src/a.rbpy',
            ]),
          ],
        ]),
      },
    };

    // Act
    const findings = listClashFindings(placed, 'std/suffix-word', reading);

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.SetClash,
        'std/suffix-word',
        'd',
      ],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly parameter: string;
    readonly readers: readonly ReadonlySet<ChapterId>[];
  }>([
    {
      condition: 'the declaration holds none of its readers',
      parameter: 'std/suffix-word',
      readers: [
        new Set([
          ChapterId.of('python'),
        ]),
      ],
    },
    {
      condition: 'the parameter is ordered',
      parameter: 'std/max-lines',
      readers: [
        new Set(),
      ],
    },
  ])('should find no clash of two books when $condition', ({ parameter, readers }) => {
    // Arrange
    const { contents, reading } = declaredOf(
      {
        books: [
          requirementOf('corp'),
          requirementOf('rival'),
        ],
      },
      [
        readStdWith(),
        packOf(
          'corp',
          {
            'std/max-lines': setOf(70),
            'std/suffix-word': setOf('Fault'),
          },
          [
            'std',
          ],
        ),
        packOf(
          'rival',
          {
            'std/max-lines': setOf(60),
            'std/suffix-word': setOf('Fiasco'),
          },
          [
            'std',
          ],
        ),
      ],
    );

    // Act
    const findings = listClashFindings(contents, parameter, {
      ...reading,
      readers,
    });

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it.each<{
    readonly chapters: readonly string[];
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly setters: readonly Setter[];
  }>([
    {
      chapters: [
        'loop-a',
        'loop-b',
      ],
      condition: 'each of two folders that are their own parents sets its own',
      found: [
        [
          FindingCode.SetClash,
          'p',
          'd',
        ],
      ],
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'loop-a',
          },
          textOf('x'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'loop-b',
          },
          textOf('y'),
        ),
      ],
    },
    {
      chapters: [
        'python',
        'typescript',
      ],
      condition: 'three chapters of one layer set three values',
      found: [
        [
          FindingCode.SetClash,
          'p',
          'd',
        ],
      ],
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'python',
          },
          textOf('x'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'typescript',
          },
          textOf('y'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'javascript',
          },
          textOf('z'),
        ),
      ],
    },
    {
      chapters: [
        'web-http',
        'api',
      ],
      condition: 'a folder under one of the two sets the other’s value everywhere',
      found: [],
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'web',
          },
          textOf('x'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'api',
          },
          textOf('y'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'web-http',
          },
          textOf('y'),
        ),
      ],
    },
    {
      chapters: [
        'web-http',
        'api',
      ],
      condition: 'a folder under one of the two sets the other’s value in the first one’s place',
      found: [],
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'web',
            holdsIn: [
              'module',
            ],
          },
          textOf('x'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'api',
          },
          textOf('y'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'web-http',
            holdsIn: [
              'module',
            ],
          },
          textOf('y'),
        ),
      ],
    },
    {
      chapters: [
        'web-http',
        'api',
      ],
      condition: 'a folder under one of the two sets the other’s value in another place',
      found: [
        [
          FindingCode.SetClash,
          'p',
          'd',
        ],
      ],
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'web',
            holdsIn: [
              'module',
            ],
          },
          textOf('x'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'api',
          },
          textOf('y'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'web-http',
            holdsIn: [
              'gem',
            ],
          },
          textOf('y'),
        ),
      ],
    },
    {
      chapters: [
        'python',
        'typescript',
      ],
      condition: 'one of the two holds everywhere and the other in a place',
      found: [
        [
          FindingCode.SetClash,
          'p',
          'd',
        ],
      ],
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'python',
          },
          textOf('x'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'typescript',
            holdsIn: [
              'gem',
            ],
          },
          textOf('y'),
        ),
      ],
    },
    {
      chapters: [
        'python',
        'typescript',
      ],
      condition: 'the places of the two share one of their concepts',
      found: [
        [
          FindingCode.SetClash,
          'p',
          'd',
        ],
      ],
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'python',
            holdsIn: [
              'module',
              'gem',
            ],
          },
          textOf('x'),
        ),
        setterOf(
          {
            book: 'std',
            chapter: 'typescript',
            holdsIn: [
              'module',
              'crate',
            ],
          },
          textOf('y'),
        ),
      ],
    },
  ])(
    'should find a clash of one book’s chapters when $condition',
    ({ chapters, found, setters }) => {
      // Arrange
      const contents = wordsContentsOf(setters);

      // Act
      const findings = listClashFindings(contents, 'p', clashReadingOf(chapters));

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );

  it('should find no clash when no book declares the parameter', () => {
    // Act
    const findings = listClashFindings(contentsOf({}), 'p', clashReadingOf([]));

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

const readsOf = (parameters: readonly string[]): RuleFacts => ({
  about: undefined,
  factType: undefined,
  level: Level.Must,
  parameters: new Set(parameters),
  role: undefined,
  rolePosition: undefined,
  tightens: new Set(),
});

const unsetContentsOf = (parameter: Parameter, setters: readonly Setter[]): Contents => ({
  ...settingsOf(parameter, setters),
  records: recordsOf({
    home: 'core',
    id: 'r',
    slice: '_code',
  }),
  rules: new Map([
    [
      'r',
      readsOf([
        'p',
        'q',
      ]),
    ],
    [
      'lost',
      readsOf([
        'p',
      ]),
    ],
  ]),
});

const unsetReading: DeclaredReading = {
  declaration: {
    books: [
      requirementOf('std/_code'),
    ],
    chapters: new Set(),
    lowered: [],
    off: [],
  },
  name: 'd',
  readers: [],
};

describe('listUnsetFindings', () => {
  it.each<{
    readonly books: readonly Requirement[];
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
  }>([
    {
      books: [
        requirementOf('std/_style'),
      ],
      condition: 'only the slice of the rule that reads it is declared',
      found: [
        [
          FindingCode.ValueUnset,
          'd',
          'std/keep-retrying',
          'std/owed-limit',
        ],
      ],
    },
    {
      books: [
        requirementOf('std/_style'),
        requirementOf('acme'),
      ],
      condition: 'a declared book sets the value',
      found: [],
    },
    {
      books: [
        requirementOf('std/_code'),
      ],
      condition: "the rule's slice is not declared",
      found: [],
    },
  ])(
    'should find each bound rule that reads a value no declared book gives when $condition',
    ({ books, found }) => {
      // Arrange
      const { contents, reading } = declaredOf(
        {
          books: [
            ...books,
          ],
          chapters: [
            'python',
          ],
        },
        [
          readStdWith(),
          packOf(
            'acme',
            {
              'std/owed-limit': setOf(5),
            },
            [
              'std/_style',
            ],
          ),
        ],
      );

      // Act
      const findings = listUnsetFindings(contents, reading);

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );

  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly parameter: Parameter;
    readonly setters: readonly Setter[];
  }>([
    {
      condition: 'only the project and an undeclared book set it',
      found: [
        [
          FindingCode.ValueUnset,
          'd',
          'r',
          'p',
        ],
      ],
      parameter: {
        fallback: undefined,
        tighten: Tighten.Unordered,
      },
      setters: [
        setterOf(
          {
            chapter: 'core',
          },
          textOf('x'),
        ),
        setterOf(
          {
            book: 'lean',
            chapter: 'core',
          },
          textOf('y'),
        ),
      ],
    },
    {
      condition: 'a declared book sets it',
      found: [],
      parameter: {
        fallback: undefined,
        tighten: Tighten.Unordered,
      },
      setters: [
        setterOf(
          {
            book: 'std',
            chapter: 'core',
          },
          textOf('x'),
        ),
      ],
    },
    {
      condition: 'its default is of another kind than it tightens',
      found: [],
      parameter: {
        fallback: textOf('x'),
        tighten: Tighten.Lower,
      },
      setters: [],
    },
  ])(
    'should find each bound rule that reads a value no declared book nor default gives when $condition',
    ({ found, parameter, setters }) => {
      // Arrange
      const contents = unsetContentsOf(parameter, setters);

      // Act
      const findings = listUnsetFindings(contents, unsetReading);

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );
});

const suffixMarkers = markersOf([
  mapOf({
    concept: 'module',
    glob: [
      `src/${writeVariable('parameter.suffix-word')}/`,
    ],
    id: 'module.path',
    neg: [
      'lib/a.py',
    ],
    pos: [
      'src/Exc/a.py',
    ],
  }),
]);

const ruleReaders = new Map([
  [
    'max-lines',
    [
      new Set([
        ChapterId.of('core'),
      ]),
    ],
  ],
  [
    'suffix-word',
    [
      new Set([
        ChapterId.of('core'),
        ChapterId.of('python'),
      ]),
    ],
  ],
  [
    'owed-limit',
    [
      new Set([
        ChapterId.of('core'),
        ChapterId.of('python'),
      ]),
    ],
  ],
]);

describe('listReaders', () => {
  it.each<{
    readonly condition: string;
    readonly files: BookFilesOf;
    readonly readers: ReadonlyMap<string, readonly ReadonlySet<ChapterId>[]>;
  }>([
    {
      condition: 'only rules read parameters',
      files: {},
      readers: ruleReaders,
    },
    {
      condition: 'a marker reads a parameter too',
      files: {
        'languages/@python/markers.yaml': suffixMarkers,
      },
      readers: new Map([
        ...ruleReaders,
        [
          'suffix-word',
          [
            new Set([
              ChapterId.of('core'),
              ChapterId.of('python'),
            ]),
            new Set([
              ChapterId.of('core'),
              ChapterId.of('python'),
            ]),
          ],
        ],
      ]),
    },
  ])(
    'should give each parameter the conditions of every record that reads it when $condition',
    ({ files, readers }) => {
      // Arrange
      const read = readStdWith(files);

      // Act
      const found = listReaders(read, bookContentsOf(read));

      // Assert
      expect(found).toStrictEqual(readers);
    },
  );

  it('should give no reader of a rule without a record', () => {
    // Arrange
    const read = readStdWith();

    // Act
    const found = listReaders(
      read,
      contentsOf({
        rules: new Map([
          [
            'lost',
            readsOf([
              'p',
            ]),
          ],
        ]),
      }),
    );

    // Assert
    expect(found).toStrictEqual(new Map());
  });
});
