import { describe, expect, it } from 'bun:test';

import type { BookFiles, BookGrammar } from '../../../../../domain/book/value-objects';
import type { BookFilesOf } from '../../../../../domain/book/value-objects/__tests__/read-book.fixtures';
import { buildYamlFile } from '../../../../../domain/book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapter,
  buildRule,
  buildVocabulary,
  noMarkers,
} from '../../../../../domain/book/value-objects/__tests__/std-book.fixtures';
import { YamlRefusal } from '../../../../../domain/document/value-objects';
import type { Finding } from '../../../../../domain/finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../../../domain/finding/value-objects';
import {
  prepareFinding,
  writeMeanings,
} from '../../../../../domain/finding/value-objects/__tests__/finding.fixtures';
import type { KnownGrammar } from '../../../../contracts/__tests__/syntax-trees.fake';
import { createSyntaxTreesFake } from '../../../../contracts/__tests__/syntax-trees.fake';
import { buildBook, createFakeBooks, fakeLibrary } from '../../../__tests__/books.fixtures';
import { createCheckBook } from '../check-book.use-case';

const buildTreedFiles = (grammar: string): BookFilesOf => ({
  'book.yaml': buildYamlFile('{ id: treed, requires: [parsers] }'),
  'core/chapter.yaml': buildChapter(),
  'core/vocabulary.yaml': buildVocabulary(),
  'core/markers.yaml': noMarkers,
  'core/_code/markers.yaml': buildYamlFile(`
      - id: code.call
        concept: code
        host: ~
        tree-sitter: { grammars: [${grammar}], query: (call) }
        pos: [f(1)]
        neg: [x = 1]
    `),
  'core/_code/rules/keep-called.md': buildRule({
    concept: 'code',
    level: 'must',
    statement: 'Every **code** does a thing.',
  }),
  'core/_code/vocabulary.yaml': buildVocabulary(`
      concepts: [{ id: code, definition: "**Code** is what a machine runs." }]
      fact-types:
        - { id: code-does-thing, reading: <code> does a thing, roles: [{ id: code, concept: code }], with: [] }
    `),
});

const parsersFiles: BookFilesOf = {
  'book.yaml': buildYamlFile('{ id: parsers, requires: [] }'),
  'core/chapter.yaml': buildChapter(),
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': buildVocabulary(),
};

const treed = createFakeBooks({
  parsers: parsersFiles,
  treed: buildTreedFiles('python'),
});

const nameGrammar = (grammar: string): KnownGrammar => ({
  grammar,
  marks: new Map([
    [
      '(call)',
      new Set([
        'f(1)',
      ]),
    ],
  ]),
  syntaxErrors: new Map(),
});

const pythonGrammar: BookGrammar = {
  path: 'grammars/python.wasm',
  wasm: new Uint8Array(),
};

const bringPython = (book: BookFiles): BookFiles => ({
  ...book,
  grammars: [
    pythonGrammar,
    {
      path: 'grammars/Go.wasm',
      wasm: new Uint8Array(),
    },
  ],
});

const checkBook = createCheckBook({
  ...fakeLibrary.ports,
  syntaxTrees: createSyntaxTreesFake([]),
});

describe('createCheckBook', () => {
  it('should find nothing in a book that keeps every law', () => {
    // Act
    const { findings, notes } = checkBook({
      book: buildBook('std'),
      library: [],
    });

    // Assert
    expect([
      ...findings,
      ...notes,
    ]).toStrictEqual([]);
  });

  it('should check a book read with the books it requires', () => {
    // Arrange
    const library = [
      buildBook('std'),
    ];

    // Act
    const { findings } = checkBook({
      book: buildBook('corp'),
      library,
    });

    // Assert
    expect(writeMeanings(findings)).toStrictEqual([
      'refers-outside-scope | module.lib | concept | std/module | std/python',
      'names-nothing | keep-plain | rule | fact-type | code-does-thing',
      'names-nothing | keep-tiny | rule | fact-type | code-does-thing',
      'record-unused | module.lib | marker',
    ]);
  });

  it("should give the reading's findings among the check's", () => {
    // Act
    const { findings } = checkBook({
      book: buildBook('broken'),
      library: [],
    });

    // Assert
    expect(writeMeanings(findings)).toStrictEqual([
      'book-record-missing | broken',
      'chapter-record-missing | core | core',
      'record-file-missing | core | markers.yaml',
      `unreadable | core/vocabulary.yaml | ${YamlRefusal.Unparsable}`,
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly grammars: readonly BookGrammar[];
  }>([
    {
      condition: 'the book brings no grammar of its name',
      found: [
        prepareFinding(LawFamily.Markers, FindingCode.GrammarMissing)(
          'code',
          'code.call',
          'python',
        ),
      ],
      grammars: [],
    },
    {
      condition: 'the book brings the grammar and its query marks the fixtures as they say',
      found: [],
      grammars: [
        pythonGrammar,
      ],
    },
  ])(
    "should run a tree-sitter marker's fixtures through the syntax trees port when $condition",
    ({ found, grammars }) => {
      // Arrange
      const checkTreed = createCheckBook({
        ...treed.ports,
        syntaxTrees: createSyntaxTreesFake([
          nameGrammar('python'),
        ]),
      });

      // Act
      const { findings } = checkTreed({
        book: {
          ...buildBook('treed', treed),
          grammars,
        },
        library: [
          buildBook('parsers', treed),
        ],
      });

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );

  it.each<{
    readonly behaviour: string;
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly known: readonly KnownGrammar[];
    readonly written?: string;
  }>([
    {
      behaviour: "read the book's own grammar, whatever another book brings by its name",
      condition: 'a marker names it bare',
      found: [],
      known: [
        nameGrammar('python'),
      ],
    },
    {
      behaviour: 'read the grammar of the book it requires',
      condition: 'a marker names it with its book',
      found: [],
      known: [
        nameGrammar('python'),
        nameGrammar('parsers/python'),
      ],
      written: 'parsers/python',
    },
    {
      behaviour: 'name the file of a grammar that is refused and its fixtures as not run',
      condition: 'a marker reads it',
      found: [
        prepareFinding(LawFamily.Markers, FindingCode.FixtureNotRun)('code', 'code.call', 'pos[1]'),
        prepareFinding(LawFamily.Markers, FindingCode.FixtureNotRun)('code', 'code.call', 'neg[1]'),
        prepareFinding(LawFamily.Books, FindingCode.GrammarRefused)(
          'grammars/python.wasm',
          FindingReason.GrammarNotWasm,
        ),
      ],
      known: [],
    },
    {
      behaviour: "name another book's grammar that is refused, beside its fixtures as not run",
      condition: 'a marker reads by it',
      found: [
        prepareFinding(LawFamily.Markers, FindingCode.FixtureNotRun)('code', 'code.call', 'pos[1]'),
        prepareFinding(LawFamily.Markers, FindingCode.FixtureNotRun)('code', 'code.call', 'neg[1]'),
        prepareFinding(LawFamily.Books, FindingCode.GrammarRefused)(
          'parsers/python',
          FindingReason.GrammarNotWasm,
        ),
      ],
      known: [
        nameGrammar('python'),
      ],
      written: 'parsers/python',
    },
    {
      behaviour: 'name the file of its own grammar that is refused, and none of another book',
      condition: 'no marker reads it',
      found: [
        prepareFinding(LawFamily.Books, FindingCode.GrammarRefused)(
          'grammars/python.wasm',
          FindingReason.GrammarNotWasm,
        ),
      ],
      known: [
        nameGrammar('parsers/python'),
      ],
      written: 'parsers/python',
    },
  ])('should $behaviour when $condition', ({ found, known, written = 'python' }) => {
    // Arrange
    const books = createFakeBooks({
      parsers: parsersFiles,
      treed: buildTreedFiles(written),
    });
    const checkTreed = createCheckBook({
      ...books.ports,
      syntaxTrees: createSyntaxTreesFake(known),
    });

    // Act
    const { findings } = checkTreed({
      book: bringPython(buildBook('treed', books)),
      library: [
        bringPython(buildBook('parsers', books)),
      ],
    });

    // Assert
    expect(findings).toStrictEqual([
      prepareFinding(LawFamily.Books, FindingCode.UnknownFile)(
        'grammars/Go.wasm',
        FindingReason.NotGrammarFile,
      ),
      ...found,
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly pattern: string;
  }>([
    {
      condition: 'when it misses a sample',
      found: [
        prepareFinding(LawFamily.Markers, FindingCode.PositiveFixtureMissed)(
          'treed/code',
          'code.go',
          '1',
        ),
      ],
      pattern: 'regex: ^fn',
    },
    {
      condition: 'when the book lacks its grammar',
      found: [
        prepareFinding(LawFamily.Markers, FindingCode.GrammarMissing)(
          'treed/code',
          'code.go',
          'go',
        ),
      ],
      pattern: 'tree-sitter: { grammars: [go], query: (call) }',
    },
  ])(
    "should tell what is wrong with a marker of a required book's concept $condition",
    ({ found, pattern }) => {
      // Arrange
      const books = createFakeBooks({
        parsers: parsersFiles,
        treed: buildTreedFiles('python'),
        user: {
          ...parsersFiles,
          'book.yaml': buildYamlFile('{ id: user, requires: ["treed:code"] }'),
          'core/markers.yaml': buildYamlFile(`
            - id: code.go
              concept: treed/code
              host: ~
              ${pattern}
              pos: [func a]
              neg: [a = 1]
          `),
        },
      });
      const checkUser = createCheckBook({
        ...books.ports,
        syntaxTrees: createSyntaxTreesFake([]),
      });

      // Act
      const { findings } = checkUser({
        book: buildBook('user', books),
        library: [
          buildBook('treed', books),
          buildBook('parsers', books),
        ],
      });

      // Assert
      expect(findings.filter(({ family }): boolean => family === LawFamily.Markers)).toStrictEqual([
        ...found,
      ]);
    },
  );

  it("should ask for no grammar when only a required book's markers read by one", () => {
    // Arrange
    const books = createFakeBooks({
      parsers: parsersFiles,
      treed: buildTreedFiles('python'),
      user: {
        ...parsersFiles,
        'book.yaml': buildYamlFile('{ id: user, requires: ["treed:code"] }'),
      },
    });
    const asked: string[] = [];
    const checkUser = createCheckBook({
      ...books.ports,
      syntaxTrees: {
        read: (question) => {
          asked.push(question.grammar);

          return createSyntaxTreesFake([]).read(question);
        },
      },
    });

    // Act
    checkUser({
      book: buildBook('user', books),
      library: [
        {
          ...buildBook('treed', books),
          grammars: [
            pythonGrammar,
          ],
        },
        buildBook('parsers', books),
      ],
    });

    // Assert
    expect(asked).toStrictEqual([]);
  });

  it('should name each book required and not given', () => {
    // Act
    const { absent } = checkBook({
      book: buildBook('corp'),
      library: [],
    });

    // Assert
    expect(absent.join(' ')).toBe('std');
  });
});
