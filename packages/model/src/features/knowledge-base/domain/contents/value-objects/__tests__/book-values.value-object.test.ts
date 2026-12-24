import { describe, expect, it } from 'bun:test';

import type { ChapterRecord, SetItem } from '../../../chapter/value-objects';
import { Layer } from '../../../chapter/value-objects';
import { MarkerForm } from '../../../document/value-objects';
import type { MarkerRecord } from '../../../marker/value-objects';
import type { Setter } from '../../../parameter/value-objects';
import { Tighten } from '../../../parameter/value-objects';
import {
  buildBookSetter,
  buildList,
  buildNumber,
  buildSetter,
  buildText,
} from '../../../parameter/value-objects/__tests__/parameter.fixtures';
import type { GlobMarker } from '../../../place/value-objects';
import { buildMarked } from '../../../place/value-objects/__tests__/glob-list.fixtures';
import { buildGlobMarker } from '../../../place/value-objects/__tests__/join.fixtures';
import { ChapterId } from '../../../shelf/value-objects';
import {
  buildBookId,
  buildChapterIds,
  buildRequirement,
  buildChapter as buildShelfChapter,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { BookValues } from '../book-values.value-object';
import { buildMarker, contentsBook } from './book-contents.fixtures';

const values = BookValues.create(contentsBook);

const buildChapter = (id: string, sets: Readonly<Record<string, SetItem>>): ChapterRecord => ({
  id: ChapterId.create(id),
  layer: Layer.Platforms,
  parent: undefined,
  requires: [],
  sets: new Map(Object.entries(sets)),
});

describe('BookValues.create', () => {
  it("should put the book's chapters, all but core, on its shelf with their parents, ranks and requirements", () => {
    // Act
    const { shelf } = BookValues.create(contentsBook);

    // Assert
    expect(shelf).toStrictEqual({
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
          buildShelfChapter(4, [
            'next',
          ]),
        ],
        [
          ChapterId.create('next'),
          buildShelfChapter(
            4,
            [],
            [
              'react',
            ],
          ),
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

  it("should list each parameter's setters, a value of no kind left out", () => {
    // Act
    const { settings } = BookValues.create(contentsBook);

    // Assert
    expect(settings).toStrictEqual(
      new Map(
        Object.entries<readonly Setter[]>({
          ext: [
            buildSetter('core', buildText('js')),
            buildSetter('react', buildText('tsx'), 'code'),
          ],
          folder: [
            buildSetter('react', buildText('app')),
          ],
        }),
      ),
    );
  });

  it("should hold each concept's genus, wholes and home", () => {
    // Act
    const { concepts, homes } = BookValues.create(contentsBook);

    // Assert
    expect([
      concepts.genera.get('artefact'),
      concepts.genera.get('module'),
      concepts.wholes.get('module'),
      homes.homes.get('module'),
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
    const { parameters } = BookValues.create(contentsBook);

    // Assert
    expect(parameters.get('width')).toStrictEqual({
      fallback: buildNumber(2),
      tighten: Tighten.Unordered,
    });
  });
});

describe('BookValues.listSetters', () => {
  it("should set each parameter by core's chapter first, then by the others", () => {
    // Arrange
    const react = buildChapter('react', {
      depth: {
        holdsIn: [],
        value: 3,
      },
    });
    const core = buildChapter('core', {
      depth: {
        holdsIn: [],
        value: 2,
      },
    });

    // Act
    const setters = BookValues.listSetters([
      {
        book: buildBookId('base'),
        chapter: react,
      },
      {
        book: buildBookId('std'),
        chapter: core,
      },
    ]);

    // Assert
    expect(setters.get('depth')).toStrictEqual([
      buildSetter('core', buildNumber(2)),
      buildBookSetter('base', 'react', buildNumber(3)),
    ]);
  });
});

describe('BookValues.getMarkerConditions', () => {
  it("should close a marker's chapter and the known chapters it is read with", () => {
    // Act
    const conditions = BookValues.getMarkerConditions(values, buildMarker('module.folder'));

    // Assert
    expect(conditions).toStrictEqual(buildChapterIds('core', 'react', 'next'));
  });
});

describe('BookValues.renderPattern', () => {
  it.each([
    {
      condition: 'it reads no parameter',
      isGlob: true,
      pattern: 'src/*/',
      rendered: 'src/*/',
    },
    {
      condition: 'it reads a text parameter twice',
      isGlob: true,
      pattern: `src/\${parameter.ext}/\${parameter.ext}`,
      rendered: 'src/js/js',
    },
    {
      condition: 'it reads a number parameter',
      isGlob: false,
      pattern: `x{\${parameter.width}}`,
      rendered: 'x{2}',
    },
    {
      condition: 'a regex reads a list parameter',
      isGlob: false,
      pattern: `\\.\${parameter.words}$`,
      rendered: String.raw`\.(?:a|b)$`,
    },
    {
      condition: 'a glob reads a list parameter',
      isGlob: true,
      pattern: `**/*.\${parameter.words}`,
      rendered: undefined,
    },
    {
      condition: 'it reads an unknown parameter',
      isGlob: true,
      pattern: `**/\${parameter.ghost}`,
      rendered: undefined,
    },
    {
      condition: 'only a chapter that is not declared sets its parameter',
      isGlob: true,
      pattern: `src/\${parameter.folder}/*/`,
      rendered: 'src/lib/*/',
    },
  ])('should render a pattern as $rendered when $condition', ({ isGlob, pattern, rendered }) => {
    // Act
    const written = BookValues.renderPattern(values, pattern, {
      conditions: buildChapterIds('core'),
      declared: buildChapterIds('core'),
      isGlob,
    });

    // Assert
    expect(written).toBe(rendered);
  });

  it('should render for a core reader the value a declared chapter sets for every reader', () => {
    // Act
    const written = BookValues.renderPattern(values, `src/\${parameter.folder}/*/`, {
      conditions: buildChapterIds('core'),
      declared: buildChapterIds('core', 'react'),
      isGlob: true,
    });

    // Assert
    expect(written).toBe('src/app/*/');
  });
});

const requiredMarker: MarkerRecord = {
  ...buildMarker('feature.folder'),
  id: 'base/feature.presets',
  pattern: {
    form: MarkerForm.Glob,
    globs: [
      `\${constitution.presets}/*/`,
    ],
  },
};

describe('BookValues.listGlobMarkers', () => {
  it('should render the glob markers whose every glob renders, at their places', () => {
    // Act
    const listed = BookValues.listGlobMarkers(values, contentsBook.markers);

    // Assert
    expect(listed).toStrictEqual(
      new Map(
        Object.entries({
          'feature.folder': buildGlobMarker({
            globs: [
              'src/features/*/',
            ],
          }),
          'module.folder': buildGlobMarker({
            concept: 'module',
            globs: [
              'src/app/*/',
            ],
            with: [
              'react',
              'ghost',
            ],
          }),
        }),
      ),
    );
  });

  it.each([
    {
      condition: 'a presets folder is given',
      glob: 'presets/*/',
      reading: {
        held: buildChapterIds(),
        presetsFolder: 'presets',
      },
    },
    {
      condition: 'no presets folder is given',
      glob: '.droneey/constitution/presets.gen/*/',
      reading: undefined,
    },
  ])(
    "should place a required book's marker in that book, its presets folder $glob, when $condition",
    ({ glob, reading }) => {
      // Act
      const listed = BookValues.listGlobMarkers(
        values,
        [
          requiredMarker,
        ],
        reading,
      );

      // Assert
      expect(listed.get('base/feature.presets')).toStrictEqual(
        buildGlobMarker({
          globs: [
            glob,
          ],
          place: 'base/core',
        }),
      );
    },
  );
});

describe('BookValues.createJoin', () => {
  it('should mark a path for a concept when a glob of its kind marks it', () => {
    // Arrange
    const join = BookValues.createJoin(
      values,
      BookValues.listGlobMarkers(values, contentsBook.markers),
    );

    // Act
    const decision = join.decide({
      concept: 'code',
      path: 'src/app/a/x.ts',
    });

    // Assert
    expect(decision).toStrictEqual(buildMarked('src/app/a/'));
  });
});

describe('BookValues.createHeldJoin', () => {
  const requiringValues = BookValues.create({
    ...contentsBook,
    context: {
      ...contentsBook.context,
      books: [
        {
          id: buildBookId('app'),
          requires: [
            buildRequirement('base:x'),
          ],
        },
        {
          id: buildBookId('lib'),
          requires: [
            buildRequirement('kit:y'),
          ],
        },
      ],
    },
  });

  it.each<{
    readonly chapters: ReadonlySet<ChapterId>;
    readonly condition: string;
    readonly globMarkers: Readonly<Record<string, GlobMarker>>;
    readonly members: readonly string[];
  }>([
    {
      chapters: buildChapterIds('core'),
      condition: 'its chapter is held',
      globMarkers: {
        own: buildGlobMarker({
          place: 'core:code',
        }),
      },
      members: [
        'own',
      ],
    },
    {
      chapters: buildChapterIds('react'),
      condition: 'its chapter is not held',
      globMarkers: {
        own: buildGlobMarker({}),
      },
      members: [],
    },
    {
      chapters: buildChapterIds('core'),
      condition: "it lies in a required book's chapter level or a slice a book requires of it",
      globMarkers: {
        'base/level': buildGlobMarker({
          place: 'base/core',
        }),
        'base/x': buildGlobMarker({
          place: 'base/core:x',
        }),
        'base/y': buildGlobMarker({
          place: 'base/core:y',
        }),
      },
      members: [
        'base/level',
        'base/x',
      ],
    },
    {
      chapters: buildChapterIds('core'),
      condition: 'the chapter its `with` names is not held',
      globMarkers: {
        'feature.vue': buildGlobMarker({
          with: [
            'vue',
          ],
        }),
      },
      members: [],
    },
    {
      chapters: buildChapterIds('core', 'vue'),
      condition: 'its chapter and the chapter its `with` names are held',
      globMarkers: {
        'feature.vue': buildGlobMarker({
          with: [
            'vue',
          ],
        }),
      },
      members: [
        'feature.vue',
      ],
    },
  ])(
    'should join a glob marker as $members when $condition',
    ({ chapters, globMarkers, members }) => {
      // Act
      const join = BookValues.createHeldJoin(requiringValues, {
        chapters,
        globMarkers: new Map(Object.entries(globMarkers)),
      });

      // Assert
      expect(join.listMembers('feature')).toStrictEqual(members);
    },
  );
});

describe('BookValues.writePatternValue', () => {
  it.each([
    {
      condition: 'its items hold a character a regex reads',
      inForce: buildList('a.b', 'c'),
      written: String.raw`(?:a\.b|c)`,
    },
    {
      condition: 'it is empty, matching nothing',
      inForce: buildList(),
      written: String.raw`(?:[^\s\S])`,
    },
  ])('should write a list as an alternation when $condition', ({ inForce, written }) => {
    // Act
    const text = BookValues.writePatternValue(inForce, false);

    // Assert
    expect(text).toBe(written);
  });
});
