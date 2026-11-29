import { describe, expect, it } from 'bun:test';

import {
  mapOf,
  readBookOf,
  readJoinedBookOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { writeVariable } from '../../../document/value-objects';
import {
  baseFiles,
  baseOf,
  chapterOf,
  emptyVocabularyFile,
  entryOf,
  globMarkerOf,
  noMarkers,
  ruleOf,
} from '../../../preset/services/__tests__/preset-laws.fixtures';
import type { PresetEntry } from '../../../preset/value-objects';
import type { Placed } from '../../../record/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { bookIdOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { BookValues } from '../book-values.value-object';
import { listEntryReads, PresetBook } from '../preset-book.value-object';

const own = readBookOf('std', {
  ...baseFiles,
  'book.yaml': {
    yaml: mapOf({
      id: 'std',
      requires: [
        'lib/_code',
      ],
    }),
  },
  'languages/@python/_code/markers.yaml': noMarkers,
  'languages/@python/_code/rules/r-py.md': ruleOf({
    about: 'code',
    statement: 'Keep it short.',
    with: [
      'toml',
    ],
  }),
  'languages/@python/_code/vocabulary.yaml': emptyVocabularyFile,
  'languages/@toml/markers.yaml': {
    yaml: [
      globMarkerOf({
        concept: 'src-file',
        globs: [
          '**/*.toml',
        ],
        id: 'src-file.toml',
        negatives: [],
        positives: [],
      }),
    ],
  },
});

const lib = readBookOf('lib', {
  'book.yaml': {
    yaml: mapOf({
      id: 'lib',
      requires: [],
    }),
  },
  'core/_code/markers.yaml': noMarkers,
  'core/_code/rules/r-in.md': ruleOf({
    about: 'code',
    statement: 'Keep it in.',
    with: [],
  }),
  'core/_code/vocabulary.yaml': emptyVocabularyFile,
  'core/chapter.yaml': chapterOf([]),
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': emptyVocabularyFile,
});

const { read } = readJoinedBookOf(own, [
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

const pythonEntry = entryOf({
  chapter: 'ruff',
  files: mapOf({}),
  rule: 'r-py',
  slice: '_code',
  with: [
    'toml',
    'nope',
  ],
});

const strayEntry = entryOf({
  chapter: 'ruff',
  files: mapOf({}),
  rule: 'r-nope',
  slice: undefined,
  with: [],
});

const coreEntry = entryOf({
  chapter: 'core',
  files: mapOf({}),
  rule: 'r-a',
  slice: '_code',
  with: [],
});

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
    readonly heads: readonly ChapterId[];
  }>([
    {
      condition: 'its rule lies in another chapter, read with a known one',
      entry: pythonEntry,
      heads: [
        ChapterId.of('ruff'),
        ChapterId.of('python'),
        ChapterId.of('toml'),
      ],
    },
    {
      condition: 'its rule is unknown',
      entry: strayEntry,
      heads: [
        ChapterId.of('ruff'),
      ],
    },
    {
      condition: 'it and its rule lie in core',
      entry: coreEntry,
      heads: [],
    },
  ])("should give an entry's heads $heads when $condition", ({ entry, heads }) => {
    // Act
    const listed = PresetBook.listEntryHeads(book, entry);

    // Assert
    expect(listed).toStrictEqual(heads);
  });
});

describe('PresetBook.placeEntry', () => {
  it.each<{
    readonly condition: string;
    readonly entry: PresetEntry;
    readonly placed: Placed;
  }>([
    {
      condition: 'its rule lies in another chapter, read with a known one and an unknown one',
      entry: pythonEntry,
      placed: {
        book: bookIdOf('std'),
        home: ChapterId.of('ruff'),
        ruleConditions: new Set([
          ChapterId.of('python'),
          ChapterId.of('toml'),
        ]),
        slice: '_code',
        with: new Set([
          ChapterId.of('toml'),
        ]),
      },
    },
    {
      condition: 'its rule is unknown',
      entry: strayEntry,
      placed: {
        book: bookIdOf('std'),
        home: ChapterId.of('ruff'),
        ruleConditions: new Set(),
        slice: undefined,
        with: new Set(),
      },
    },
  ])(
    "should place an entry at its chapter and slice, under its rule's conditions and its own known ones, when $condition",
    ({ entry, placed }) => {
      // Act
      const place = PresetBook.placeEntry(book, entry);

      // Assert
      expect(place).toStrictEqual(placed);
    },
  );
});

describe('PresetBook.placeEntry of a book read without its record', () => {
  it('should place an entry in no book', () => {
    // Act
    const place = PresetBook.placeEntry(looseBook, strayEntry);

    // Assert
    expect(place).toStrictEqual({
      book: undefined,
      home: ChapterId.of('ruff'),
      ruleConditions: new Set(),
      slice: undefined,
      with: new Set(),
    });
  });
});

describe('PresetBook.getConditionChapters', () => {
  it.each<{
    readonly chapters: ReadonlySet<string>;
    readonly condition: string;
    readonly entry: PresetEntry;
  }>([
    {
      chapters: new Set([
        'core',
        'ruff',
        'toml',
        'python',
        '_code',
      ]),
      condition: 'it lies in a slice, read with a known chapter',
      entry: pythonEntry,
    },
    {
      chapters: new Set([
        'core',
        'ruff',
        'python',
      ]),
      condition: 'it lies at its chapter, its rule unknown',
      entry: strayEntry,
    },
    {
      chapters: new Set([
        'core',
        'python',
        'toml',
      ]),
      condition: 'it lies at core, its rule in another chapter read with a known one',
      entry: entryOf({
        chapter: 'core',
        files: mapOf({}),
        rule: 'r-py',
        slice: undefined,
        with: [],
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
      baseOf({
        chapter: 'ruff',
        files: mapOf({}),
        hasWhole: false,
        slice: undefined,
        with: [
          'toml',
          'nope',
        ],
      }),
    );

    // Assert
    expect(conditions).toStrictEqual(
      new Set(
        [
          'core',
          'ruff',
          'toml',
          'python',
        ].map(ChapterId.of),
      ),
    );
  });
});

describe('PresetBook.createReaderJoin', () => {
  it.each<{
    readonly chapters: readonly string[];
    readonly condition: string;
    readonly members: readonly string[];
  }>([
    {
      chapters: [],
      condition: 'the reader is read with no chapter',
      members: [
        'src-file.path',
      ],
    },
    {
      chapters: [
        'toml',
      ],
      condition: "the reader is read with the chapter of a kind's marker",
      members: [
        'src-file.path',
        'src-file.toml',
      ],
    },
  ])(
    "should join the markers $members of a concept's kinds when $condition",
    ({ chapters, members }) => {
      // Arrange
      const placed = PresetBook.placeEntry(
        book,
        entryOf({
          chapter: 'core',
          files: mapOf({}),
          rule: 'r-a',
          slice: '_code',
          with: chapters,
        }),
      );

      // Act
      const join = PresetBook.createReaderJoin(book, placed, new Set(chapters));

      // Assert
      expect(join.listMembers('code')).toStrictEqual(members);
    },
  );
});

describe('PresetBook.createReaderJoin of a book read without its record', () => {
  it('should join the markers of its own places that the reader sees', () => {
    // Arrange
    const placed = PresetBook.placeEntry(looseBook, coreEntry);

    // Act
    const join = PresetBook.createReaderJoin(looseBook, placed, new Set());

    // Assert
    expect(join.listMembers('code')).toStrictEqual([
      'src-file.path',
    ]);
  });
});

describe('listEntryReads', () => {
  it('should list each concept and parameter a setting reads, in its keys, values and regexes', () => {
    // Arrange
    const files = mapOf({
      [`${writeVariable('marker.a')}.json`]: mapOf({
        k: [
          writeVariable('parameter.p'),
          3,
        ],
        r: {
          tag: 'regex',
          value: writeVariable('marker.b'),
        },
      }),
    });

    // Act
    const reads = listEntryReads(files);

    // Assert
    expect(reads).toStrictEqual({
      concepts: new Set([
        'a',
        'b',
      ]),
      parameters: new Set([
        'p',
      ]),
    });
  });
});
