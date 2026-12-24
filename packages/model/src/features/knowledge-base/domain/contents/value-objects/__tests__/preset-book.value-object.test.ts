import { describe, expect, it } from 'bun:test';

import {
  buildJoinedBook,
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import {
  baseFiles,
  buildBase,
  buildEntry,
  buildRule,
  emptyVocabularyFile,
  libFiles,
  noMarkers,
  requiringLib,
} from '../../../preset/services/__tests__/preset-laws.fixtures';
import type { PresetEntry } from '../../../preset/value-objects';
import type { Placed } from '../../../record/value-objects';
import type { ChapterId } from '../../../shelf/value-objects';
import { buildChapterIds } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { BookValues } from '../book-values.value-object';
import { listEntryReads, PresetBook } from '../preset-book.value-object';
import { buildPlaced } from './contents.fixtures';

const own = buildReadBook('std', {
  ...baseFiles,
  'book.yaml': requiringLib,
  'languages/@python/_code/markers.yaml': noMarkers,
  'languages/@python/_code/rules/r-py.md': buildRule({
    statement: 'Keep it short.',
    with: [
      'toml',
    ],
  }),
  'languages/@python/_code/vocabulary.yaml': emptyVocabularyFile,
  'languages/@toml/markers.yaml': buildYamlFile(
    '- { id: src-file.toml, concept: src-file, glob: ["**/*.toml"], pos: [], neg: [] }',
  ),
});

const lib = buildReadBook('lib', {
  ...libFiles,
  'core/_code/rules/r-in.md': buildRule({
    statement: 'Keep it in.',
  }),
});

const { read } = buildJoinedBook(own, [
  lib,
]);

const values = BookValues.create(read);

const book = PresetBook.create(read, values);

const looseBook = PresetBook.create(
  {
    ...read,
    book: undefined,
  },
  values,
);

const pythonEntry = buildEntry({
  chapter: 'ruff',
  rule: 'r-py',
  with: [
    'toml',
    'nope',
  ],
});

const strayEntry = buildEntry({
  chapter: 'ruff',
  rule: 'r-nope',
  slice: undefined,
});

const coreEntry = buildEntry({});

describe('PresetBook.create', () => {
  it("should hold the book's own rules and its required books' by their ids", () => {
    // Act
    const created = PresetBook.create(read, values);

    // Assert
    expect([
      ...created.rules.keys(),
    ]).toStrictEqual([
      'r-a',
      'r-py',
      'lib/r-in',
    ]);
  });
});

describe('PresetBook.listEntryHeads', () => {
  it.each<{
    readonly condition: string;
    readonly entry: PresetEntry;
    readonly heads: ReadonlySet<ChapterId>;
  }>([
    {
      condition: 'its rule lies in another chapter, read with a known one',
      entry: pythonEntry,
      heads: buildChapterIds('ruff', 'python', 'toml'),
    },
    {
      condition: 'its rule is unknown',
      entry: strayEntry,
      heads: buildChapterIds('ruff'),
    },
    {
      condition: 'it and its rule lie in core',
      entry: coreEntry,
      heads: buildChapterIds(),
    },
  ])("should give an entry's heads $heads when $condition", ({ entry, heads }) => {
    // Act
    const listed = PresetBook.listEntryHeads(book, entry);

    // Assert
    expect(listed).toStrictEqual([
      ...heads,
    ]);
  });
});

describe('PresetBook.placeEntry', () => {
  it.each<{
    readonly condition: string;
    readonly entry: PresetEntry;
    readonly from: PresetBook;
    readonly placed: Placed;
  }>([
    {
      condition: 'its rule lies in another chapter, read with a known one and an unknown one',
      entry: pythonEntry,
      from: book,
      placed: buildPlaced({
        home: 'ruff',
        ruleConditions: [
          'python',
          'toml',
        ],
        slice: '_code',
        with: [
          'toml',
        ],
      }),
    },
    {
      condition: 'its rule is unknown',
      entry: strayEntry,
      from: book,
      placed: buildPlaced({
        home: 'ruff',
      }),
    },
    {
      condition: 'the book is read without its record, so in no book',
      entry: strayEntry,
      from: looseBook,
      placed: {
        ...buildPlaced({
          home: 'ruff',
        }),
        book: undefined,
      },
    },
  ])(
    "should place an entry at its chapter and slice, under its rule's conditions and its own known ones, when $condition",
    ({ entry, from, placed }) => {
      // Act
      const place = PresetBook.placeEntry(from, entry);

      // Assert
      expect(place).toStrictEqual(placed);
    },
  );
});

describe('PresetBook.getConditionChapters', () => {
  it.each<{
    readonly chapters: ReadonlySet<string>;
    readonly condition: string;
    readonly entry: PresetEntry;
  }>([
    {
      chapters: buildChapterIds('core', 'ruff', 'toml', 'python', '_code'),
      condition: 'it lies in a slice, read with a known chapter',
      entry: pythonEntry,
    },
    {
      chapters: buildChapterIds('core', 'ruff', 'python'),
      condition: 'it lies at its chapter, its rule unknown',
      entry: strayEntry,
    },
    {
      chapters: buildChapterIds('core', 'python', 'toml'),
      condition: 'it lies at core, its rule in another chapter read with a known one',
      entry: buildEntry({
        rule: 'r-py',
        slice: undefined,
      }),
    },
  ])(
    "should close the entry's tool, conditions and rule over the shelf when $condition",
    ({ chapters, entry }) => {
      // Act
      const conditions = PresetBook.getConditionChapters(book, entry);

      // Assert
      expect(conditions).toStrictEqual(chapters);
    },
  );
});

describe('PresetBook.getBaseConditionChapters', () => {
  it("should close a base's chapter and its known `with` chapters over the shelf", () => {
    // Act
    const conditions = PresetBook.getBaseConditionChapters(
      book,
      buildBase({
        chapter: 'ruff',
        with: [
          'toml',
          'nope',
        ],
      }),
    );

    // Assert
    expect(conditions).toStrictEqual(buildChapterIds('core', 'ruff', 'toml', 'python'));
  });
});

describe('PresetBook.createReaderJoin', () => {
  it.each<{
    readonly chapters: readonly string[];
    readonly condition: string;
    readonly from: PresetBook;
    readonly members: readonly string[];
  }>([
    {
      chapters: [],
      condition: 'the reader is read with no chapter',
      from: book,
      members: [
        'src-file.path',
      ],
    },
    {
      chapters: [
        'toml',
      ],
      condition: "the reader is read with the chapter of a kind's marker",
      from: book,
      members: [
        'src-file.path',
        'src-file.toml',
      ],
    },
    {
      chapters: [],
      condition: 'the book is read without its record',
      from: looseBook,
      members: [
        'src-file.path',
      ],
    },
  ])(
    "should join the markers $members of a concept's kinds when $condition",
    ({ chapters, from, members }) => {
      // Arrange
      const placed = PresetBook.placeEntry(
        from,
        buildEntry({
          with: chapters,
        }),
      );

      // Act
      const join = PresetBook.createReaderJoin(from, placed, new Set(chapters));

      // Assert
      expect(join.listMembers('code')).toStrictEqual(members);
    },
  );
});

describe('listEntryReads', () => {
  it('should list each concept and parameter a setting reads, in its keys, values, parts of places and regexes', () => {
    // Arrange
    const files = readYamlMap(`
      \${marker.a}.json:
        k: ["\${parameter.p}", 3, "\${marker.c.include}", "\${marker.book/d.exclude}"]
        r: !regex \${marker.b}
    `);

    // Act
    const reads = listEntryReads(files);

    // Assert
    expect(reads).toStrictEqual({
      concepts: new Set([
        'a',
        'c',
        'book/d',
        'b',
      ]),
      parameters: new Set([
        'p',
      ]),
    });
  });
});
