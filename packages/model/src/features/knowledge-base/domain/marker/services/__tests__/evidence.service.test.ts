import { describe, expect, it } from 'bun:test';

import type { DeclarationRecord } from '../../../declaration/value-objects';
import { MarkerForm, YamlValue } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { PRESETS_FOLDER } from '../../../preset/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { MarkerRecord } from '../../value-objects';
import type { ChapterEvidence, Evidence } from '../evidence.service';
import { checkEvidence, EvidenceStatus, readEvidenceRun } from '../evidence.service';
import type { UnitMarking } from '../unit-marking.service';
import {
  buildFiles,
  findMarker,
  globsUnit,
  pythonUnit,
  readMarking,
  toolUnit,
} from './unit-marking.fixtures';

const codeJs = findMarker(readMarking(toolUnit), 'mark/code.js');

const buildCodeGlob = (id: string, chapter: string, glob: string): MarkerRecord => ({
  ...codeJs,
  id,
  pattern: {
    form: MarkerForm.Glob,
    globs: [
      glob,
    ],
  },
  place: {
    ...codeJs.place,
    chapter: ChapterId.create(chapter),
  },
});

const buildOffUnit = (chapter: string): DeclarationRecord => ({
  ...pythonUnit,
  overrides: [
    {
      chapter,
      level: 'off',
      reason: 'its own book',
    },
  ],
});

type Decided = Extract<
  Evidence,
  {
    readonly status: EvidenceStatus.Decided;
  }
>;

const buildDecided = (fields: Partial<Decided>): Evidence => ({
  status: EvidenceStatus.Decided,
  undeclared: [],
  unevidenced: [],
  unmarked: [],
  ...fields,
});

// Why: each chapter, its markers, and the paths each marks.
const readChapterEvidence = (text: string): readonly ChapterEvidence[] =>
  [
    ...readYamlMap(text),
  ].map(([chapter, markers]) => ({
    chapter: ChapterId.create(chapter),
    evidence: [
      ...(YamlValue.readAsMap(markers) ?? []),
    ].map(([marker, paths]) => ({
      marker,
      paths: YamlValue.listTexts(paths),
    })),
  }));

describe('checkEvidence', () => {
  it.each<{
    readonly condition: string;
    readonly evidence: Evidence;
    readonly extra: readonly MarkerRecord[];
    readonly files: Readonly<Record<string, string | undefined>>;
    readonly record: DeclarationRecord;
  }>([
    {
      condition: "a declared chapter no glob evidence covers reads every file's text",
      evidence: {
        paths: [
          'README.md',
          'src/a.py',
        ],
        status: EvidenceStatus.TextsNeeded,
      },
      extra: [],
      files: {
        'src/a.py': undefined,
        'README.md': undefined,
      },
      record: toolUnit,
    },
    {
      condition:
        "the texts are given, the tool's text evidence and another language's file among them",
      evidence: buildDecided({
        undeclared: readChapterEvidence('js: { mark/code.js: [lib/b.js] }'),
        unmarked: [
          'README.md',
          'lib/b.js',
        ],
      }),
      extra: [],
      files: {
        'src/a.py': 'tool = 1',
        'lib/b.js': 'b',
        'README.md': 'readme',
      },
      record: toolUnit,
    },
    {
      condition:
        'no file but one `exclude` leaves out and one the generator writes evidences the chapter the unit declares',
      evidence: buildDecided({
        unevidenced: [
          ChapterId.create('python'),
        ],
        unmarked: [
          'README.md',
        ],
      }),
      extra: [],
      files: {
        'README.md': 'readme',
        'vendor/a.py': undefined,
        [`${PRESETS_FOLDER}/tool/a.py`]: undefined,
      },
      record: pythonUnit,
    },
    {
      condition:
        "two chapters the unit does not hold mark its files, a chapter's markers and their paths out of order",
      evidence: buildDecided({
        undeclared: readChapterEvidence(`
          js: { mark/code.js: [lib/b.js, lib/c.js], mark/x.mjs: [lib/x.mjs] }
          tool: { mark/z.ts: [lib/z.ts] }
        `),
        unevidenced: [
          ChapterId.create('python'),
        ],
        unmarked: [
          'lib/b.js',
          'lib/c.js',
          'lib/x.mjs',
          'lib/z.ts',
        ],
      }),
      extra: [
        buildCodeGlob('mark/z.ts', 'tool', '**/*.ts'),
        buildCodeGlob('mark/x.mjs', 'js', '**/*.mjs'),
      ],
      files: {
        'lib/c.js': 'c',
        'lib/b.js': 'b',
        'lib/x.mjs': 'x',
        'lib/z.ts': 'z',
      },
      record: pythonUnit,
    },
    {
      condition:
        'only a chapter the unit does not hold, which requires the declared one, is evidenced',
      evidence: buildDecided({
        undeclared: readChapterEvidence('tool: { mark/dependency.tool: [notes.md] }'),
        unevidenced: [
          ChapterId.create('python'),
        ],
        unmarked: [
          'notes.md',
        ],
      }),
      extra: [],
      files: {
        'notes.md': 'tool',
      },
      record: pythonUnit,
    },
    {
      condition:
        'globs cover the declared chapter and evidence one it does not hold, so no content marker needs a text',
      evidence: buildDecided({
        undeclared: readChapterEvidence('tool: { mark/stop.glob: [x.tool] }'),
        unmarked: [
          'x.tool',
        ],
      }),
      extra: [
        buildCodeGlob('mark/stop.glob', 'tool', '**/*.tool'),
      ],
      files: {
        'src/a.py': undefined,
        'x.tool': 'x',
      },
      record: pythonUnit,
    },
    {
      condition:
        'nothing evidences the declared chapters of globs, in code-point order, nor one of an event alone',
      evidence: buildDecided({
        unevidenced: [
          ChapterId.create('js'),
          ChapterId.create('python'),
        ],
      }),
      extra: [
        {
          ...codeJs,
          id: 'mark/unformed',
          pattern: undefined,
        },
        {
          ...codeJs,
          id: 'mark/zed.stop',
          pattern: {
            form: MarkerForm.Event,
            name: 'Stop',
          },
          place: {
            ...codeJs.place,
            chapter: ChapterId.create('zed'),
          },
        },
      ],
      files: {},
      record: globsUnit,
    },
    {
      condition:
        'a chapter of the book the unit turns off marks its files: no undeclared chapter, and it has evidence',
      evidence: buildDecided({
        unmarked: [
          'lib/b.js',
        ],
      }),
      extra: [],
      files: {
        'src/a.py': 'x',
        'lib/b.js': 'b',
      },
      record: buildOffUnit('mark/js'),
    },
    {
      condition:
        "another book's chapter of the same id is turned off: the book's markers still show it undeclared",
      evidence: buildDecided({
        undeclared: readChapterEvidence('js: { mark/code.js: [lib/b.js] }'),
        unmarked: [
          'lib/b.js',
        ],
      }),
      extra: [],
      files: {
        'src/a.py': 'x',
        'lib/b.js': 'b',
      },
      record: buildOffUnit('acme/js'),
    },
    {
      condition: 'no file evidences a chapter the unit turns off',
      evidence: buildDecided({
        unevidenced: [
          ChapterId.create('js'),
        ],
      }),
      extra: [],
      files: {
        'src/a.py': 'x',
      },
      record: buildOffUnit('mark/js'),
    },
  ])('should answer $evidence.status when $condition', ({ evidence, extra, files, record }) => {
    // Arrange
    const read = readMarking(record);
    const marking: UnitMarking = {
      ...read,
      markers: [
        ...extra,
        ...read.markers,
      ],
    };

    // Act
    const answer = checkEvidence(marking, readEvidenceRun(marking, buildFiles(files)), new Map());

    // Assert
    expect(answer).toStrictEqual(evidence);
  });
});

describe('readEvidenceRun', () => {
  it('should ask the query of every tree-sitter marker of the declared books whose host holds a read file', () => {
    // Act
    const { queries } = readEvidenceRun(
      readMarking(pythonUnit),
      buildFiles({
        'src/a.py': '# a',
      }),
    );

    // Assert
    expect(
      queries.map(({ marker, positives }) => [
        marker,
        positives,
      ]),
    ).toStrictEqual([
      [
        'mark/code.header',
        [
          '# a',
        ],
      ],
    ]);
  });
});
