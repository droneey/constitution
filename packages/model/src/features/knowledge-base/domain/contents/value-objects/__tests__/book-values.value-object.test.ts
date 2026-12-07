import { describe, expect, it } from 'bun:test';

import type { ChapterRecord, SetItem } from '../../../chapter/value-objects';
import { Layer } from '../../../chapter/value-objects';
import { MarkerForm, writeVariable } from '../../../document/value-objects';
import type { MarkerRecord } from '../../../marker/value-objects';
import type { Value } from '../../../parameter/value-objects';
import { Tighten, ValueKind } from '../../../parameter/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { BookValues } from '../book-values.value-object';
import { buildMarker, contentsBook } from './book-contents.fixtures';

const values = BookValues.create(contentsBook);

const buildChapter = (id: string, sets: ReadonlyMap<string, SetItem>): ChapterRecord => ({
  id: ChapterId.create(id),
  layer: Layer.Platforms,
  parent: undefined,
  requires: [],
  sets,
});

describe('BookValues.create', () => {
  it("should put the book's chapters, all but core, on its shelf with their parents, ranks and requirements", () => {
    // Act
    const created = BookValues.create(contentsBook);

    // Assert
    expect(created.shelf).toStrictEqual({
      books: new Map([
        [
          buildBookId('std'),
          {
            requires: new Set(),
          },
        ],
      ]),
      chapters: new Map([
        [
          ChapterId.create('react'),
          {
            parents: new Set(),
            rank: 4,
            requires: new Set([
              ChapterId.create('next'),
            ]),
          },
        ],
        [
          ChapterId.create('next'),
          {
            parents: new Set([
              ChapterId.create('react'),
            ]),
            rank: 4,
            requires: new Set(),
          },
        ],
      ]),
    });
  });

  it('should put no book on the shelf of a book read without its record', () => {
    // Act
    const created = BookValues.create({
      ...contentsBook,
      book: undefined,
    });

    // Assert
    expect(created.shelf.books).toStrictEqual(new Map());
  });

  it("should list each parameter's setters, core's first, a value of no kind left out", () => {
    // Act
    const created = BookValues.create(contentsBook);

    // Assert
    expect(created.settings).toStrictEqual(
      new Map([
        [
          'ext',
          [
            {
              book: buildBookId('std'),
              chapter: ChapterId.create('core'),
              holdsIn: new Set(),
              value: {
                kind: ValueKind.Text,
                text: 'js',
              },
            },
            {
              book: buildBookId('std'),
              chapter: ChapterId.create('react'),
              holdsIn: new Set([
                'code',
              ]),
              value: {
                kind: ValueKind.Text,
                text: 'tsx',
              },
            },
          ],
        ],
        [
          'folder',
          [
            {
              book: buildBookId('std'),
              chapter: ChapterId.create('react'),
              holdsIn: new Set(),
              value: {
                kind: ValueKind.Text,
                text: 'app',
              },
            },
          ],
        ],
      ]),
    );
  });

  it("should hold each concept's genus, wholes and home", () => {
    // Act
    const created = BookValues.create(contentsBook);

    // Assert
    expect([
      created.concepts.genera.get('artefact'),
      created.concepts.genera.get('module'),
      created.concepts.wholes.get('module'),
      created.homes.homes.get('module'),
    ]).toStrictEqual([
      new Set(),
      new Set([
        'code',
      ]),
      new Set([
        'feature',
      ]),
      ChapterId.create('core'),
    ]);
  });

  it("should hold each parameter's default as a value", () => {
    // Act
    const created = BookValues.create(contentsBook);

    // Assert
    expect(created.parameters.get('width')).toStrictEqual({
      fallback: {
        kind: ValueKind.Number,
        number: 2,
      },
      tighten: Tighten.Unordered,
    });
  });
});

describe('BookValues.listSetters', () => {
  it("should set each parameter by core's chapter first, then by the others, skipping a value of no kind", () => {
    // Act
    const setters = BookValues.listSetters([
      {
        book: buildBookId('base'),
        chapter: buildChapter(
          'react',
          new Map([
            [
              'depth',
              {
                holdsIn: [
                  'component',
                ],
                value: 3,
              },
            ],
          ]),
        ),
      },
      {
        book: undefined,
        chapter: buildChapter(
          'core',
          new Map([
            [
              'depth',
              {
                holdsIn: [],
                value: 2,
              },
            ],
            [
              'name',
              {
                holdsIn: [],
                value: true,
              },
            ],
          ]),
        ),
      },
    ]);

    // Assert
    expect(setters).toStrictEqual(
      new Map([
        [
          'depth',
          [
            {
              book: undefined,
              chapter: ChapterId.create('core'),
              holdsIn: new Set(),
              value: {
                kind: ValueKind.Number,
                number: 2,
              },
            },
            {
              book: buildBookId('base'),
              chapter: ChapterId.create('react'),
              holdsIn: new Set([
                'component',
              ]),
              value: {
                kind: ValueKind.Number,
                number: 3,
              },
            },
          ],
        ],
      ]),
    );
  });
});

describe('BookValues.getMarkerConditions', () => {
  it("should close a marker's chapter and the known chapters it is read with", () => {
    // Arrange
    const marker = buildMarker('module.folder');

    // Act
    const conditions = BookValues.getMarkerConditions(values, marker);

    // Assert
    expect(conditions).toStrictEqual(
      new Set([
        ChapterId.create('core'),
        ChapterId.create('react'),
        ChapterId.create('next'),
      ]),
    );
  });
});

describe('BookValues.renderPattern', () => {
  it.each<{
    readonly condition: string;
    readonly isGlob: boolean;
    readonly pattern: string;
    readonly rendered: string | undefined;
  }>([
    {
      condition: 'it reads no parameter',
      isGlob: true,
      pattern: 'src/*/',
      rendered: 'src/*/',
    },
    {
      condition: 'it reads a text parameter twice',
      isGlob: true,
      pattern: `src/${writeVariable('parameter.ext')}/${writeVariable('parameter.ext')}`,
      rendered: 'src/js/js',
    },
    {
      condition: 'it reads a number parameter',
      isGlob: false,
      pattern: `x{${writeVariable('parameter.width')}}`,
      rendered: 'x{2}',
    },
    {
      condition: 'a regex reads a list parameter',
      isGlob: false,
      pattern: String.raw`\.${writeVariable('parameter.words')}$`,
      rendered: String.raw`\.(?:a|b)$`,
    },
    {
      condition: 'a glob reads a list parameter',
      isGlob: true,
      pattern: `**/*.${writeVariable('parameter.words')}`,
      rendered: undefined,
    },
    {
      condition: 'it reads an unknown parameter',
      isGlob: true,
      pattern: `**/${writeVariable('parameter.ghost')}`,
      rendered: undefined,
    },
  ])('should render a pattern as $rendered when $condition', ({ isGlob, pattern, rendered }) => {
    // Act
    const written = BookValues.renderPattern(values, pattern, {
      conditions: new Set([
        ChapterId.create('core'),
      ]),
      declared: new Set([
        ChapterId.create('core'),
      ]),
      isGlob,
    });

    // Assert
    expect(written).toBe(rendered);
  });

  it('should render the value the most specific held chapter sets', () => {
    // Act
    const written = BookValues.renderPattern(
      values,
      `src/${writeVariable('parameter.folder')}/*/`,
      {
        conditions: new Set([
          ChapterId.create('core'),
          ChapterId.create('react'),
        ]),
        declared: new Set([
          ChapterId.create('core'),
          ChapterId.create('react'),
        ]),
        isGlob: true,
      },
    );

    // Assert
    expect(written).toBe('src/app/*/');
  });

  it.each<{
    readonly condition: string;
    readonly declared: readonly string[];
    readonly rendered: string;
  }>([
    {
      condition: 'it declares a chapter that sets the value for every reader',
      declared: [
        'core',
        'react',
      ],
      rendered: 'src/app/*/',
    },
    {
      condition: 'it declares only its own conditions',
      declared: [
        'core',
      ],
      rendered: 'src/lib/*/',
    },
  ])('should render $rendered for a core reader when $condition', ({ declared, rendered }) => {
    // Act
    const written = BookValues.renderPattern(
      values,
      `src/${writeVariable('parameter.folder')}/*/`,
      {
        conditions: new Set([
          ChapterId.create('core'),
        ]),
        declared: new Set(declared.map(ChapterId.create)),
        isGlob: true,
      },
    );

    // Assert
    expect(written).toBe(rendered);
  });
});

const requiredMarker: MarkerRecord = {
  ...buildMarker('feature.folder'),
  id: 'base/feature.presets',
  pattern: {
    form: MarkerForm.Glob,
    globs: [
      `${writeVariable('constitution.presets')}/*/`,
    ],
  },
};

const globMarkers = BookValues.listGlobMarkers(values, contentsBook.markers);

describe('BookValues.listGlobMarkers', () => {
  it('should render the glob markers whose every glob renders, at their places', () => {
    // Act
    const listed = BookValues.listGlobMarkers(values, contentsBook.markers);

    // Assert
    expect(listed).toStrictEqual(
      new Map([
        [
          'module.folder',
          {
            chapter: ChapterId.create('core'),
            concept: 'module',
            globs: [
              'src/app/*/',
            ],
            place: 'core',
            with: [
              'react',
              'ghost',
            ],
          },
        ],
        [
          'feature.folder',
          {
            chapter: ChapterId.create('core'),
            concept: 'feature',
            globs: [
              'src/features/*/',
            ],
            place: 'core',
            with: [],
          },
        ],
      ]),
    );
  });

  it.each<{
    readonly condition: string;
    readonly folder: string | undefined;
    readonly glob: string;
  }>([
    {
      condition: 'a presets folder is given',
      folder: 'presets',
      glob: 'presets/*/',
    },
    {
      condition: 'no presets folder is given',
      folder: undefined,
      glob: '.droneey/constitution/presets.gen/*/',
    },
  ])(
    "should place a required book's marker in that book, its presets folder $glob, when $condition",
    ({ folder, glob }) => {
      // Act
      const listed = BookValues.listGlobMarkers(
        values,
        [
          requiredMarker,
        ],
        folder === undefined
          ? undefined
          : {
              held: new Set(),
              presetsFolder: folder,
            },
      );

      // Assert
      expect(listed).toStrictEqual(
        new Map([
          [
            'base/feature.presets',
            {
              chapter: ChapterId.create('core'),
              concept: 'feature',
              globs: [
                glob,
              ],
              place: 'base/core',
              with: [],
            },
          ],
        ]),
      );
    },
  );
});

describe('BookValues.createJoin', () => {
  it.each<{
    readonly chain: string;
    readonly concept: string;
    readonly condition: string;
    readonly path: string;
  }>([
    {
      chain: 'src/app/a/',
      concept: 'code',
      condition: "a kind's glob marks the path",
      path: 'src/app/a/x.ts',
    },
    {
      chain: 'src/features/a/',
      concept: 'feature',
      condition: "the concept's own glob marks the path",
      path: 'src/features/a/x.ts',
    },
  ])(
    'should mark $path for $concept by the chain $chain when $condition',
    ({ chain, concept, path }) => {
      // Arrange
      const join = BookValues.createJoin(values, globMarkers);

      // Act
      const decision = join.decide({
        concept,
        path,
      });

      // Assert
      expect(decision).toStrictEqual({
        chain: new Set([
          chain,
        ]),
        isMarked: true,
      });
    },
  );
});

describe('BookValues.createHeldJoin', () => {
  it.each<{
    readonly chapter: string;
    readonly condition: string;
    readonly members: readonly string[];
  }>([
    {
      chapter: 'core',
      condition: "the marker's chapter is held",
      members: [
        'feature.folder',
      ],
    },
    {
      chapter: 'react',
      condition: "the marker's chapter is not held",
      members: [],
    },
  ])('should join the glob markers $members when $condition', ({ chapter, members }) => {
    // Arrange
    const join = BookValues.createHeldJoin(values, {
      chapters: new Set([
        ChapterId.create(chapter),
      ]),
      globMarkers,
    });

    // Act
    const listed = join.listMembers('feature');

    // Assert
    expect(listed).toStrictEqual(members);
  });

  it("should join a required book's marker when its chapter is held", () => {
    // Arrange
    const join = BookValues.createHeldJoin(values, {
      chapters: new Set([
        ChapterId.create('core'),
      ]),
      globMarkers: BookValues.listGlobMarkers(values, [
        requiredMarker,
      ]),
    });

    // Act
    const listed = join.listMembers('feature');

    // Assert
    expect(listed).toStrictEqual([
      'base/feature.presets',
    ]);
  });
});

describe('BookValues.createHeldJoin over the slices books require', () => {
  it("should join the book's own markers and a required book's markers in the slices a book requires of it", () => {
    // Arrange
    const shelved = BookValues.create({
      ...contentsBook,
      context: {
        ...contentsBook.context,
        books: [
          {
            id: buildBookId('app'),
            requires: [
              {
                book: buildBookId('base'),
                slice: '_x',
              },
            ],
          },
          {
            id: buildBookId('lib'),
            requires: [
              {
                book: buildBookId('kit'),
                slice: '_y',
              },
            ],
          },
        ],
      },
    });
    const join = BookValues.createHeldJoin(shelved, {
      chapters: new Set([
        ChapterId.create('core'),
      ]),
      globMarkers: new Map([
        [
          'base/x',
          {
            chapter: ChapterId.create('core'),
            concept: 'feature',
            globs: [
              'x/*/',
            ],
            place: 'base/core:x',
            with: [],
          },
        ],
        [
          'base/y',
          {
            chapter: ChapterId.create('core'),
            concept: 'feature',
            globs: [
              'y/*/',
            ],
            place: 'base/core:y',
            with: [],
          },
        ],
        [
          'own',
          {
            chapter: ChapterId.create('core'),
            concept: 'feature',
            globs: [
              'own/*/',
            ],
            place: 'core:code',
            with: [],
          },
        ],
      ]),
    });

    // Act
    const listed = join.listMembers('feature');

    // Assert
    expect(listed).toStrictEqual([
      'base/x',
      'own',
    ]);
  });
});

describe('BookValues.createHeldJoin over a marker with a `with`', () => {
  it.each<{
    readonly chapters: readonly string[];
    readonly condition: string;
    readonly members: readonly string[];
  }>([
    {
      chapters: [
        'core',
      ],
      condition: 'the chapter its `with` names is not held',
      members: [],
    },
    {
      chapters: [
        'core',
        'vue',
      ],
      condition: 'its chapter and the chapter its `with` names are held',
      members: [
        'feature.vue',
      ],
    },
  ])('should join the glob markers $members when $condition', ({ chapters, members }) => {
    // Arrange
    const join = BookValues.createHeldJoin(values, {
      chapters: new Set(chapters.map(ChapterId.create)),
      globMarkers: new Map([
        [
          'feature.vue',
          {
            chapter: ChapterId.create('core'),
            concept: 'feature',
            globs: [
              'vue/*/',
            ],
            place: 'core',
            with: [
              'vue',
            ],
          },
        ],
      ]),
    });

    // Act
    const listed = join.listMembers('feature');

    // Assert
    expect(listed).toStrictEqual([
      ...members,
    ]);
  });
});

describe('BookValues.writePatternValue', () => {
  it.each<{
    readonly condition: string;
    readonly inForce: Value | undefined;
    readonly isGlob: boolean;
    readonly written: string | undefined;
  }>([
    {
      condition: 'when a list lies in a pattern that is no glob',
      inForce: {
        items: [
          'a.b',
          'c',
        ],
        kind: ValueKind.List,
      },
      isGlob: false,
      written: String.raw`(?:a\.b|c)`,
    },
    {
      condition: 'when an empty list lies in a pattern that is no glob, matching nothing',
      inForce: {
        items: [],
        kind: ValueKind.List,
      },
      isGlob: false,
      written: String.raw`(?:[^\s\S])`,
    },
    {
      condition: 'when a list lies in a glob',
      inForce: {
        items: [
          'c',
        ],
        kind: ValueKind.List,
      },
      isGlob: true,
      written: undefined,
    },
    {
      condition: 'when a number lies in a text',
      inForce: {
        kind: ValueKind.Number,
        number: 2,
      },
      isGlob: false,
      written: '2',
    },
    {
      condition: 'when no value is in force',
      inForce: undefined,
      isGlob: false,
      written: undefined,
    },
  ])('should write a value inside a pattern $condition', ({ inForce, isGlob, written }) => {
    // Act
    const text = BookValues.writePatternValue(inForce, isGlob);

    // Assert
    expect(text).toBe(written);
  });
});
