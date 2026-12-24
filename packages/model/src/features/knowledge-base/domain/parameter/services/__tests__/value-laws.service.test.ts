import { describe, expect, it } from 'bun:test';

import { buildYamlFile } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { readStdWith } from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { Contents } from '../../../contents/value-objects';
import { BookValues, createBookContents } from '../../../contents/value-objects';
import {
  buildContents,
  buildRecords,
} from '../../../contents/value-objects/__tests__/contents.fixtures';
import type { Declaration } from '../../../declaration/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { RuleFacts } from '../../../rule/value-objects';
import { Level } from '../../../rule/value-objects';
import type { ChapterId } from '../../../shelf/value-objects';
import {
  buildBookShelf,
  buildChapter,
  buildChapterIds,
  buildRequirement,
  buildShelf,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { Parameter, Setter } from '../../value-objects';
import { Tighten } from '../../value-objects';
import {
  buildBookSetter,
  buildList,
  buildNumber,
  buildSetter,
  buildText,
} from '../../value-objects/__tests__/parameter.fixtures';
import {
  listClashFindings,
  listParameterReaders,
  listUnsetFindings,
  listWithoutEffectFindings,
} from '../value-laws.service';

const buildWithoutEffect = prepareFinding(LawFamily.Values, FindingCode.SetWithoutEffect);

const unsetLines: Parameter = {
  fallback: undefined,
  tighten: Tighten.Lower,
};

const lowerLines: Parameter = {
  fallback: buildNumber(100),
  tighten: Tighten.Lower,
};

const unionWords: Parameter = {
  fallback: undefined,
  tighten: Tighten.Superset,
};

const unsetWord: Parameter = {
  fallback: undefined,
  tighten: Tighten.Unordered,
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

const buildDeclared = (fields: Partial<Declaration>): Declaration => ({
  books: [],
  chapters: new Set(),
  lowered: [],
  loweredChapters: [],
  off: [],
  offChapters: [],
  ...fields,
});

describe('listWithoutEffectFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly parameter: Parameter;
    readonly setters: readonly Setter[];
  }>([
    {
      condition: 'no default or other setting stands beside it',
      found: [],
      parameter: unsetLines,
      setters: [
        buildSetter('python', buildNumber(3)),
      ],
    },
    {
      condition: 'two settings of one chapter are each looser than the default',
      found: [
        buildWithoutEffect('python', 'p', FindingReason.Default),
      ],
      parameter: lowerLines,
      setters: [
        buildSetter('python', buildNumber(150)),
        buildSetter('python', buildNumber(120)),
      ],
    },
    {
      condition: 'only a chapter that requires it sets a stricter one',
      found: [],
      parameter: lowerLines,
      setters: [
        buildSetter('react', buildNumber(40)),
        buildSetter('typescript', buildNumber(45), 'module'),
      ],
    },
    {
      condition: 'a stricter setting of a chapter it requires holds in a narrower place',
      found: [],
      parameter: lowerLines,
      setters: [
        buildSetter('react', buildNumber(50)),
        buildSetter('typescript', buildNumber(45), 'module'),
      ],
    },
    {
      condition: 'a stricter setting of a chapter it requires holds in another place',
      found: [],
      parameter: lowerLines,
      setters: [
        buildSetter('react', buildNumber(50), 'module'),
        buildSetter('typescript', buildNumber(45), 'gem'),
      ],
    },
    {
      condition: 'a stricter setting of a chapter it requires holds in its place and one more',
      found: [
        buildWithoutEffect('react', 'p', 'typescript'),
      ],
      parameter: lowerLines,
      setters: [
        buildSetter('react', buildNumber(50), 'module'),
        buildSetter('typescript', buildNumber(45), 'module', 'gem'),
      ],
    },
    {
      condition: 'a stricter setting of a chapter it requires holds in only one of its places',
      found: [],
      parameter: lowerLines,
      setters: [
        buildSetter('react', buildNumber(50), 'module', 'gem'),
        buildSetter('typescript', buildNumber(45), 'module'),
      ],
    },
    {
      condition: 'a stricter setting of core holds in another place',
      found: [
        buildWithoutEffect('python', 'p', 'core'),
      ],
      parameter: lowerLines,
      setters: [
        buildSetter('core', buildNumber(45), 'gem'),
        buildSetter('python', buildNumber(50), 'module'),
      ],
    },
    {
      condition: 'the first value it is weighed against is its own and a later one is stricter',
      found: [
        buildWithoutEffect('react', 'p', 'typescript'),
      ],
      parameter: lowerLines,
      setters: [
        buildSetter('react', buildNumber(50)),
        buildSetter('typescript', buildNumber(45)),
        buildSetter('javascript', buildNumber(50)),
      ],
    },
    {
      condition: 'only the default and two settings of core together leave it nothing to add',
      found: [
        buildWithoutEffect('python', 'p', FindingReason.Default, 'core', 'core'),
      ],
      parameter: {
        fallback: buildList('a', 'c'),
        tighten: Tighten.Superset,
      },
      setters: [
        buildSetter('core', buildList('b')),
        buildSetter('core', buildList('d')),
        buildSetter('python', buildList('a', 'b')),
      ],
    },
    {
      condition: 'the chapters it is weighed against are set out of code-point order',
      found: [
        buildWithoutEffect('react', 'p', 'javascript', 'typescript'),
      ],
      parameter: unionWords,
      setters: [
        buildSetter('react', buildList('a', 'b')),
        buildSetter('typescript', buildList('a', 'c')),
        buildSetter('javascript', buildList('b', 'd')),
      ],
    },
    {
      condition: 'core sets a value of another kind beside the chapters it is weighed against',
      found: [
        buildWithoutEffect('react', 'p', 'javascript', 'typescript'),
      ],
      parameter: unionWords,
      setters: [
        buildSetter('core', buildNumber(7)),
        buildSetter('react', buildList('a', 'b')),
        buildSetter('javascript', buildList('b', 'd')),
        buildSetter('typescript', buildList('a', 'c')),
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
        buildSetter('python', buildList('a', 'b', 'c')),
      ],
    },
  ])(
    'should find each setting the values it joins leave nothing to add when $condition',
    ({ found, parameter, setters }) => {
      // Act
      const findings = listWithoutEffectFindings(buildSettings(parameter, setters), 'p');

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );

  it('should find nothing when no book declares the parameter', () => {
    // Act
    const findings = listWithoutEffectFindings(buildContents({}), 'p');

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

const clashShelf = {
  ...buildShelf({
    api: buildChapter(1),
    'loop-a': buildChapter(
      1,
      [],
      [
        'loop-a',
      ],
    ),
    'loop-b': buildChapter(
      1,
      [],
      [
        'loop-b',
      ],
    ),
  }),
  books: buildBookShelf([
    [
      'corp',
      [
        'std',
      ],
    ],
    [
      'rival',
      [
        'std',
      ],
    ],
    [
      'group',
      [
        'corp',
        'rival',
      ],
    ],
  ]).books,
};

const onePath = new Set([
  'src/a.rbpy',
]);

const buildClashContents = (parameter: Parameter, setters: readonly Setter[]): Contents => ({
  ...buildSettings(parameter, setters),
  concepts: {
    genera: new Map([
      [
        'module',
        new Set([
          'code',
        ]),
      ],
    ]),
    wholes: new Map(),
  },
  homes: {
    homes: new Map(),
    places: new Map(
      Object.entries({
        gem: onePath,
        script: onePath,
      }),
    ),
  },
  shelf: clashShelf,
});

type DeclaredReading = Parameters<typeof listClashFindings>[2];

const buildClashReading = (
  chapters: ReadonlySet<ChapterId>,
  reader: ReadonlySet<ChapterId> = new Set(),
): DeclaredReading => ({
  declaration: buildDeclared({
    books: [
      buildRequirement('group'),
    ],
    chapters,
  }),
  name: 'd',
  readers: [
    reader,
  ],
});

const clashes = [
  prepareFinding(LawFamily.Values, FindingCode.SetClash)('p', 'd'),
];

describe('listClashFindings', () => {
  it.each<{
    readonly chapters: ReadonlySet<ChapterId>;
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly setters: readonly Setter[];
  }>([
    {
      chapters: buildChapterIds(),
      condition: 'two books, neither requiring the other, set two values',
      found: clashes,
      setters: [
        buildBookSetter('corp', 'core', buildText('x')),
        buildBookSetter('rival', 'core', buildText('y')),
      ],
    },
    {
      chapters: buildChapterIds(),
      condition: 'a book that requires both sets its own beside them',
      found: [],
      setters: [
        buildBookSetter('corp', 'core', buildText('x')),
        buildBookSetter('rival', 'core', buildText('y')),
        buildBookSetter('group', 'core', buildText('z')),
      ],
    },
    {
      chapters: buildChapterIds('python', 'typescript'),
      condition: 'one sets it in a concept that is a kind of the other’s',
      found: clashes,
      setters: [
        buildSetter('python', buildText('x'), 'module'),
        buildSetter('typescript', buildText('y'), 'code'),
      ],
    },
    {
      chapters: buildChapterIds('python', 'typescript'),
      condition: 'each sets it in a concept that no path holds beside the other’s',
      found: [],
      setters: [
        buildSetter('python', buildText('x'), 'module'),
        buildSetter('typescript', buildText('y'), 'gem'),
      ],
    },
    {
      chapters: buildChapterIds('python', 'typescript'),
      condition: 'the concepts of the two lie at one path',
      found: clashes,
      setters: [
        buildSetter('python', buildText('x'), 'script'),
        buildSetter('typescript', buildText('y'), 'gem'),
      ],
    },
    {
      chapters: buildChapterIds('python', 'react'),
      condition: 'a chapter of a later layer, declared beside both, sets its own',
      found: [],
      setters: [
        buildSetter('python', buildText('x'), 'module'),
        buildSetter('typescript', buildText('y'), 'code'),
        buildSetter('react', buildText('z')),
      ],
    },
    {
      chapters: buildChapterIds('python', 'typescript'),
      condition: 'only a chapter that is not declared sets its own over both',
      found: clashes,
      setters: [
        buildSetter('python', buildText('x')),
        buildSetter('typescript', buildText('y')),
        buildSetter('react', buildText('z')),
      ],
    },
    {
      chapters: buildChapterIds('loop-a', 'loop-b'),
      condition: 'each of two folders that are their own parents sets its own',
      found: clashes,
      setters: [
        buildSetter('loop-a', buildText('x')),
        buildSetter('loop-b', buildText('y')),
      ],
    },
    {
      chapters: buildChapterIds('python', 'typescript'),
      condition: 'three chapters of one layer set three values',
      found: clashes,
      setters: [
        buildSetter('python', buildText('x')),
        buildSetter('typescript', buildText('y')),
        buildSetter('javascript', buildText('z')),
      ],
    },
    {
      chapters: buildChapterIds('web-http', 'api'),
      condition: 'a folder under one of the two sets the other’s value everywhere',
      found: [],
      setters: [
        buildSetter('web', buildText('x')),
        buildSetter('api', buildText('y')),
        buildSetter('web-http', buildText('y')),
      ],
    },
    {
      chapters: buildChapterIds('web-http', 'api'),
      condition: 'a folder under one of the two sets the other’s value in the first one’s place',
      found: [],
      setters: [
        buildSetter('web', buildText('x'), 'module'),
        buildSetter('api', buildText('y')),
        buildSetter('web-http', buildText('y'), 'module'),
      ],
    },
    {
      chapters: buildChapterIds('web-http', 'api'),
      condition: 'a folder under one of the two sets the other’s value in another place',
      found: clashes,
      setters: [
        buildSetter('web', buildText('x'), 'module'),
        buildSetter('api', buildText('y')),
        buildSetter('web-http', buildText('y'), 'gem'),
      ],
    },
    {
      chapters: buildChapterIds('python', 'typescript'),
      condition: 'one of the two holds everywhere and the other in a place',
      found: clashes,
      setters: [
        buildSetter('python', buildText('x')),
        buildSetter('typescript', buildText('y'), 'gem'),
      ],
    },
    {
      chapters: buildChapterIds('python', 'typescript'),
      condition: 'the places of the two share one of their concepts',
      found: clashes,
      setters: [
        buildSetter('python', buildText('x'), 'module', 'gem'),
        buildSetter('typescript', buildText('y'), 'module', 'crate'),
      ],
    },
  ])(
    'should find the values set to one parameter that nothing settles when $condition',
    ({ chapters, found, setters }) => {
      // Arrange
      const contents = buildClashContents(unsetWord, setters);

      // Act
      const findings = listClashFindings(contents, 'p', buildClashReading(chapters));

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );

  it.each([
    {
      condition: 'the declaration holds none of its readers',
      contents: buildClashContents(unsetWord, [
        buildBookSetter('corp', 'core', buildText('x')),
        buildBookSetter('rival', 'core', buildText('y')),
      ]),
      reader: buildChapterIds('python'),
    },
    {
      condition: 'the parameter is ordered',
      contents: buildClashContents(lowerLines, [
        buildBookSetter('corp', 'core', buildNumber(70)),
        buildBookSetter('rival', 'core', buildNumber(60)),
      ]),
      reader: buildChapterIds(),
    },
    {
      condition: 'no book declares the parameter',
      contents: buildContents({}),
      reader: buildChapterIds(),
    },
  ])('should find no clash when $condition', ({ contents, reader }) => {
    // Act
    const findings = listClashFindings(contents, 'p', buildClashReading(new Set(), reader));

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

const buildRuleFacts = (...parameters: readonly string[]): RuleFacts => ({
  about: undefined,
  factType: undefined,
  level: Level.Must,
  parameters: new Set(parameters),
  role: undefined,
  rolePosition: undefined,
  tightens: new Set(),
});

const unset = prepareFinding(LawFamily.Values, FindingCode.ValueUnset)('d', 'r', 'p');

describe('listUnsetFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly parameter: Parameter;
    readonly setters: readonly Setter[];
    readonly slice: string;
  }>([
    {
      condition: 'only the project and an undeclared book set it',
      found: [
        unset,
      ],
      parameter: unsetWord,
      setters: [
        {
          ...buildSetter('core', buildText('x')),
          book: undefined,
        },
        buildBookSetter('lean', 'core', buildText('y')),
      ],
      slice: 'code',
    },
    {
      condition: 'a declared book sets it',
      found: [],
      parameter: unsetWord,
      setters: [
        buildSetter('core', buildText('x')),
      ],
      slice: 'code',
    },
    {
      condition: 'its default is of another kind than it tightens',
      found: [],
      parameter: {
        fallback: buildText('x'),
        tighten: Tighten.Lower,
      },
      setters: [],
      slice: 'code',
    },
    {
      condition: 'the slice of the rule is not declared',
      found: [],
      parameter: unsetWord,
      setters: [],
      slice: 'style',
    },
  ])(
    'should find each bound rule that reads a value no declared book nor default gives when $condition',
    ({ found, parameter, setters, slice }) => {
      // Arrange
      const contents = {
        ...buildSettings(parameter, setters),
        records: buildRecords({
          home: 'core',
          id: 'r',
          slice: '_code',
        }),
        rules: new Map(
          Object.entries({
            lost: buildRuleFacts('p'),
            r: buildRuleFacts('p', 'q'),
          }),
        ),
      };

      // Act
      const findings = listUnsetFindings(contents, {
        declaration: buildDeclared({
          books: [
            buildRequirement(`std:${slice}`),
          ],
        }),
        name: 'd',
        readers: [],
      });

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );
});

describe('listParameterReaders', () => {
  it('should give each parameter the conditions of every rule and marker that reads it', () => {
    // Arrange
    const read = readStdWith({
      'languages/@python/markers.yaml': buildYamlFile(`
        - { id: module.path, concept: module, glob: ["src/\${parameter.suffix-word}/"], pos: [], neg: [] }
      `),
    });

    // Act
    const readers = listParameterReaders(
      read,
      createBookContents(read, {
        references: [],
        values: BookValues.create(read),
      }),
    );

    // Assert
    expect(readers).toStrictEqual(
      new Map(
        Object.entries({
          'max-lines': [
            buildChapterIds('core'),
          ],
          'owed-limit': [
            buildChapterIds('core', 'python'),
          ],
          'suffix-word': [
            buildChapterIds('core', 'python'),
            buildChapterIds('core', 'python'),
          ],
        }),
      ),
    );
  });

  it('should give no reader of a rule without a record', () => {
    // Act
    const readers = listParameterReaders(
      readStdWith(),
      buildContents({
        rules: new Map(
          Object.entries({
            lost: buildRuleFacts('p'),
          }),
        ),
      }),
    );

    // Assert
    expect(readers).toStrictEqual(new Map());
  });
});
