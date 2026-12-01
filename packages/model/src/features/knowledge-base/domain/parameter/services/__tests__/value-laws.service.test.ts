import { describe, expect, it } from 'bun:test';

import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildConcept,
  buildMap,
  buildReadBook,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { DeclarationFields } from '../../../book/value-objects/__tests__/std-book.fixtures';
import {
  buildChapter,
  buildDeclaration,
  buildMarkers,
  buildSet,
  buildVocabulary,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { Contents } from '../../../contents/value-objects';
import { BookValues, createBookContents } from '../../../contents/value-objects';
import {
  buildContents,
  buildRecords,
} from '../../../contents/value-objects/__tests__/contents.fixtures';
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
  buildBookId,
  buildRequirement,
  buildShelf,
  buildChapter as buildShelfChapter,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { Parameter, Setter, Value } from '../../value-objects';
import { Tighten, ValueKind } from '../../value-objects';
import {
  listClashFindings,
  listParameterReaders,
  listUnsetFindings,
  listWithoutEffectFindings,
} from '../value-laws.service';

type DeclaredReading = Parameters<typeof listUnsetFindings>[1];

const buildRubyFiles = (sets: Readonly<Record<string, YamlValue>>): BookFilesOf => ({
  'languages/@ruby/chapter.yaml': buildChapter(sets),
  'languages/@ruby/markers.yaml': buildMarkers([
    buildMap({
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
  'languages/@ruby/vocabulary.yaml': buildVocabulary({
    concepts: [
      buildConcept({
        id: 'gem',
        kindOf: 'code',
        definition: 'A **gem** is **code** in Ruby.',
      }),
    ],
  }),
});

const buildDjangoFiles = (sets: Readonly<Record<string, YamlValue>>): BookFilesOf => ({
  'implementations/@django/chapter.yaml': buildChapter(sets, [
    'python',
  ]),
  'implementations/@django/markers.yaml': buildMarkers(),
  'implementations/@django/vocabulary.yaml': buildVocabulary({}),
});

const buildPack = (
  id: string,
  sets: Readonly<Record<string, YamlValue>>,
  requires: readonly string[],
): ReadBook =>
  buildReadBook(id, {
    'book.yaml': {
      yaml: buildMap({
        id,
        requires: [
          ...requires,
        ],
      }),
    },
    'core/chapter.yaml': buildChapter(sets),
    'core/markers.yaml': buildMarkers(),
    'core/vocabulary.yaml': buildVocabulary({}),
  });

const buildBookContents = (read: ReadBook): Contents =>
  createBookContents(read, {
    references: [],
    values: BookValues.create(read),
  });

const buildDeclared = (
  fields: DeclarationFields,
  library: readonly ReadBook[],
): {
  readonly contents: Contents;
  readonly reading: DeclaredReading;
} => {
  const record = buildDeclaration(fields);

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

const twiceLooseContents = buildContents({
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
          chapter: ChapterId.create('python'),
          holdsIn: new Set(),
          value: {
            kind: ValueKind.Number,
            number: 150,
          },
        },
        {
          book: undefined,
          chapter: ChapterId.create('python'),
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

const unionContents = buildContents({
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
          chapter: ChapterId.create('core'),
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
          chapter: ChapterId.create('core'),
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
          chapter: ChapterId.create('python'),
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

const buildNumber = (number: number): Value => ({
  kind: ValueKind.Number,
  number,
});

const buildList = (...items: string[]): Value => ({
  items,
  kind: ValueKind.List,
});

const buildText = (text: string): Value => ({
  kind: ValueKind.Text,
  text,
});

const buildSetter = (
  where: {
    readonly book?: string;
    readonly chapter: string;
    readonly holdsIn?: readonly string[];
  },
  given: Value,
): Setter => ({
  book: where.book === undefined ? undefined : buildBookId(where.book),
  chapter: ChapterId.create(where.chapter),
  holdsIn: new Set(where.holdsIn ?? []),
  value: given,
});

const lowerLines: Parameter = {
  fallback: buildNumber(100),
  tighten: Tighten.Lower,
};

const unionWords: Parameter = {
  fallback: undefined,
  tighten: Tighten.Superset,
};

const buildSettings = (parameter: Parameter, setters: readonly Setter[]): Contents =>
  buildContents({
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
      const contents = buildBookContents(
        readStdWith({
          ...buildDjangoFiles({
            'max-lines': buildSet(60, [
              'module',
            ]),
            'owed-limit': buildSet(3, [
              'module',
            ]),
            'suffix-word': buildSet('Dj'),
          }),
          'languages/@python/chapter.yaml': buildChapter({
            'max-lines': buildSet(50, [
              'module',
            ]),
            'suffix-word': buildSet('Exc', [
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
    const contents = buildBookContents(
      readStdWith({
        'languages/@python/chapter.yaml': buildChapter({
          'max-lines': buildSet(150, [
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
    const contents = buildBookContents(
      readStdWith({
        ...buildDjangoFiles({
          'max-lines': buildSet(40),
        }),
        'languages/@python/chapter.yaml': buildChapter({
          'max-lines': buildSet(45, [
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
        buildSetter(
          {
            chapter: 'react',
          },
          buildNumber(50),
        ),
        buildSetter(
          {
            chapter: 'typescript',
            holdsIn: [
              'module',
            ],
          },
          buildNumber(45),
        ),
      ],
    },
    {
      condition: 'a stricter setting of a chapter it requires holds in another place',
      found: [],
      parameter: lowerLines,
      setters: [
        buildSetter(
          {
            chapter: 'react',
            holdsIn: [
              'module',
            ],
          },
          buildNumber(50),
        ),
        buildSetter(
          {
            chapter: 'typescript',
            holdsIn: [
              'gem',
            ],
          },
          buildNumber(45),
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
        buildSetter(
          {
            chapter: 'react',
            holdsIn: [
              'module',
            ],
          },
          buildNumber(50),
        ),
        buildSetter(
          {
            chapter: 'typescript',
            holdsIn: [
              'module',
              'gem',
            ],
          },
          buildNumber(45),
        ),
      ],
    },
    {
      condition: 'a stricter setting of a chapter it requires holds in only one of its places',
      found: [],
      parameter: lowerLines,
      setters: [
        buildSetter(
          {
            chapter: 'react',
            holdsIn: [
              'module',
              'gem',
            ],
          },
          buildNumber(50),
        ),
        buildSetter(
          {
            chapter: 'typescript',
            holdsIn: [
              'module',
            ],
          },
          buildNumber(45),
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
        buildSetter(
          {
            chapter: 'core',
            holdsIn: [
              'gem',
            ],
          },
          buildNumber(45),
        ),
        buildSetter(
          {
            chapter: 'python',
            holdsIn: [
              'module',
            ],
          },
          buildNumber(50),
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
        buildSetter(
          {
            chapter: 'react',
          },
          buildNumber(50),
        ),
        buildSetter(
          {
            chapter: 'typescript',
          },
          buildNumber(45),
        ),
        buildSetter(
          {
            chapter: 'javascript',
          },
          buildNumber(50),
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
        buildSetter(
          {
            chapter: 'react',
          },
          buildList('a', 'b'),
        ),
        buildSetter(
          {
            chapter: 'typescript',
          },
          buildList('a', 'c'),
        ),
        buildSetter(
          {
            chapter: 'javascript',
          },
          buildList('b', 'd'),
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
        buildSetter(
          {
            chapter: 'core',
          },
          buildNumber(7),
        ),
        buildSetter(
          {
            chapter: 'react',
          },
          buildList('a', 'b'),
        ),
        buildSetter(
          {
            chapter: 'javascript',
          },
          buildList('b', 'd'),
        ),
        buildSetter(
          {
            chapter: 'typescript',
          },
          buildList('a', 'c'),
        ),
      ],
    },
    {
      condition: 'an unordered list holds more words than the default',
      found: [],
      parameter: {
        fallback: buildList('a', 'b'),
        tighten: Tighten.Unordered,
      },
      setters: [
        buildSetter(
          {
            chapter: 'python',
          },
          buildList('a', 'b', 'c'),
        ),
      ],
    },
  ])(
    'should find each setting a value it joins leaves nothing to add when $condition',
    ({ found, parameter, setters }) => {
      // Arrange
      const contents = buildSettings(parameter, setters);

      // Act
      const findings = listWithoutEffectFindings(contents, 'p');

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );

  it('should find nothing when no book declares the parameter', () => {
    // Act
    const findings = listWithoutEffectFindings(buildContents({}), 'p');

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

const placedShelf = buildShelf({
  api: buildShelfChapter(1),
  'loop-a': buildShelfChapter(
    1,
    [],
    [
      'loop-a',
    ],
  ),
  'loop-b': buildShelfChapter(
    1,
    [],
    [
      'loop-b',
    ],
  ),
});

const buildClashReading = (chapters: readonly string[]): DeclaredReading => ({
  declaration: {
    books: [
      buildRequirement('std'),
    ],
    chapters: new Set(chapters.map(ChapterId.create)),
    lowered: [],
    loweredChapters: [],
    off: [],
    offChapters: [],
  },
  name: 'd',
  readers: [
    new Set(),
  ],
});

const buildWordsContents = (setters: readonly Setter[]): Contents => ({
  ...buildSettings(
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
    const { contents, reading } = buildDeclared(
      {
        books: [
          buildRequirement('corp'),
          buildRequirement('rival'),
        ],
      },
      [
        readStdWith(),
        buildPack(
          'corp',
          {
            'std/suffix-word': buildSet('Fault'),
          },
          [
            'std',
          ],
        ),
        buildPack(
          'rival',
          {
            'std/suffix-word': buildSet('Fiasco'),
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
    const { contents, reading } = buildDeclared(
      {
        books: [
          buildRequirement('corp'),
          buildRequirement('rival'),
          buildRequirement('acme'),
        ],
      },
      [
        readStdWith(),
        buildPack(
          'corp',
          {
            'std/suffix-word': buildSet('Fault'),
          },
          [
            'std',
          ],
        ),
        buildPack(
          'rival',
          {
            'std/suffix-word': buildSet('Fiasco'),
          },
          [
            'std',
          ],
        ),
        buildPack(
          'acme',
          {
            'std/suffix-word': buildSet('Failure'),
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
    const { contents, reading } = buildDeclared(
      {
        books: [
          buildRequirement('std'),
        ],
        chapters: [
          ...chapters,
        ],
      },
      [
        readStdWith({
          ...buildDjangoFiles({
            'suffix-word': buildSet('Dj'),
          }),
          ...buildRubyFiles({
            'suffix-word': buildSet('Rb', ruby),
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
    const { contents, reading } = buildDeclared(
      {
        books: [
          buildRequirement('std'),
        ],
        chapters: [
          'python',
          'ruby',
        ],
      },
      [
        readStdWith(
          buildRubyFiles({
            'suffix-word': buildSet('Rb', [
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
          ChapterId.create('python'),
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
    const { contents, reading } = buildDeclared(
      {
        books: [
          buildRequirement('corp'),
          buildRequirement('rival'),
        ],
      },
      [
        readStdWith(),
        buildPack(
          'corp',
          {
            'std/max-lines': buildSet(70),
            'std/suffix-word': buildSet('Fault'),
          },
          [
            'std',
          ],
        ),
        buildPack(
          'rival',
          {
            'std/max-lines': buildSet(60),
            'std/suffix-word': buildSet('Fiasco'),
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
        buildSetter(
          {
            book: 'std',
            chapter: 'loop-a',
          },
          buildText('x'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'loop-b',
          },
          buildText('y'),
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
        buildSetter(
          {
            book: 'std',
            chapter: 'python',
          },
          buildText('x'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'typescript',
          },
          buildText('y'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'javascript',
          },
          buildText('z'),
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
        buildSetter(
          {
            book: 'std',
            chapter: 'web',
          },
          buildText('x'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'api',
          },
          buildText('y'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'web-http',
          },
          buildText('y'),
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
        buildSetter(
          {
            book: 'std',
            chapter: 'web',
            holdsIn: [
              'module',
            ],
          },
          buildText('x'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'api',
          },
          buildText('y'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'web-http',
            holdsIn: [
              'module',
            ],
          },
          buildText('y'),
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
        buildSetter(
          {
            book: 'std',
            chapter: 'web',
            holdsIn: [
              'module',
            ],
          },
          buildText('x'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'api',
          },
          buildText('y'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'web-http',
            holdsIn: [
              'gem',
            ],
          },
          buildText('y'),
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
        buildSetter(
          {
            book: 'std',
            chapter: 'python',
          },
          buildText('x'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'typescript',
            holdsIn: [
              'gem',
            ],
          },
          buildText('y'),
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
        buildSetter(
          {
            book: 'std',
            chapter: 'python',
            holdsIn: [
              'module',
              'gem',
            ],
          },
          buildText('x'),
        ),
        buildSetter(
          {
            book: 'std',
            chapter: 'typescript',
            holdsIn: [
              'module',
              'crate',
            ],
          },
          buildText('y'),
        ),
      ],
    },
  ])(
    'should find a clash of one book’s chapters when $condition',
    ({ chapters, found, setters }) => {
      // Arrange
      const contents = buildWordsContents(setters);

      // Act
      const findings = listClashFindings(contents, 'p', buildClashReading(chapters));

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );

  it('should find no clash when no book declares the parameter', () => {
    // Act
    const findings = listClashFindings(buildContents({}), 'p', buildClashReading([]));

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

const listReads = (parameters: readonly string[]): RuleFacts => ({
  about: undefined,
  factType: undefined,
  level: Level.Must,
  parameters: new Set(parameters),
  role: undefined,
  rolePosition: undefined,
  tightens: new Set(),
});

const buildUnsetContents = (parameter: Parameter, setters: readonly Setter[]): Contents => ({
  ...buildSettings(parameter, setters),
  records: buildRecords({
    home: 'core',
    id: 'r',
    slice: '_code',
  }),
  rules: new Map([
    [
      'r',
      listReads([
        'p',
        'q',
      ]),
    ],
    [
      'lost',
      listReads([
        'p',
      ]),
    ],
  ]),
});

const unsetReading: DeclaredReading = {
  declaration: {
    books: [
      buildRequirement('std:code'),
    ],
    chapters: new Set(),
    lowered: [],
    loweredChapters: [],
    off: [],
    offChapters: [],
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
        buildRequirement('std:style'),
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
        buildRequirement('std:style'),
        buildRequirement('acme'),
      ],
      condition: 'a declared book sets the value',
      found: [],
    },
    {
      books: [
        buildRequirement('std:code'),
      ],
      condition: "the rule's slice is not declared",
      found: [],
    },
  ])(
    'should find each bound rule that reads a value no declared book gives when $condition',
    ({ books, found }) => {
      // Arrange
      const { contents, reading } = buildDeclared(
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
          buildPack(
            'acme',
            {
              'std/owed-limit': buildSet(5),
            },
            [
              'std:style',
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
        buildSetter(
          {
            chapter: 'core',
          },
          buildText('x'),
        ),
        buildSetter(
          {
            book: 'lean',
            chapter: 'core',
          },
          buildText('y'),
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
        buildSetter(
          {
            book: 'std',
            chapter: 'core',
          },
          buildText('x'),
        ),
      ],
    },
    {
      condition: 'its default is of another kind than it tightens',
      found: [],
      parameter: {
        fallback: buildText('x'),
        tighten: Tighten.Lower,
      },
      setters: [],
    },
  ])(
    'should find each bound rule that reads a value no declared book nor default gives when $condition',
    ({ found, parameter, setters }) => {
      // Arrange
      const contents = buildUnsetContents(parameter, setters);

      // Act
      const findings = listUnsetFindings(contents, unsetReading);

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );
});

const suffixMarkers = buildMarkers([
  buildMap({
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
        ChapterId.create('core'),
      ]),
    ],
  ],
  [
    'suffix-word',
    [
      new Set([
        ChapterId.create('core'),
        ChapterId.create('python'),
      ]),
    ],
  ],
  [
    'owed-limit',
    [
      new Set([
        ChapterId.create('core'),
        ChapterId.create('python'),
      ]),
    ],
  ],
]);

describe('listParameterReaders', () => {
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
              ChapterId.create('core'),
              ChapterId.create('python'),
            ]),
            new Set([
              ChapterId.create('core'),
              ChapterId.create('python'),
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
      const found = listParameterReaders(read, buildBookContents(read));

      // Assert
      expect(found).toStrictEqual(readers);
    },
  );

  it('should give no reader of a rule without a record', () => {
    // Arrange
    const read = readStdWith();

    // Act
    const found = listParameterReaders(
      read,
      buildContents({
        rules: new Map([
          [
            'lost',
            listReads([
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
