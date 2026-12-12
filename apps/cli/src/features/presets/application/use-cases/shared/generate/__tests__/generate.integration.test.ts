import { describe, expect, it } from 'bun:test';

import type { Finding, UnitFile, YamlValue } from '@droneey/constitution-model';
import {
  FileBodyKind,
  FileFormat,
  FileKeyKind,
  FindingCode,
  InputProblemCode,
  InputStatus,
  LawFamily,
} from '@droneey/constitution-model';

import { MAX_TEXT_BYTES } from '../../../../../domain/generation/errors';
import { buildCopy } from '../../../../../domain/generation/value-objects/__tests__/units.fixtures';
import type { ProjectPath } from '../../../../../domain/shared/value-objects';
import { buildPath } from '../../../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import type { VersionControl } from '../../../../contracts';
import type { MemoryProject } from '../../../../contracts/__tests__/memory-project.fixtures';
import { createModelQueriesFake } from '../../../../contracts/__tests__/model-queries.fake';
import { createVersionControlFake } from '../../../../contracts/__tests__/version-control.fake';
import type { HarnessStart } from '../../../__tests__/presets.fixtures';
import {
  createPresetsHarness,
  genBook,
  readGenAt,
  readProject,
  summarize,
} from '../../../__tests__/presets.fixtures';

const bookPaths = Object.keys(genBook);

const oneProject: HarnessStart = {
  files: {
    ...readProject('one'),
    ...genBook,
  },
  ignored: bookPaths,
};

const finding: Finding = {
  code: FindingCode.LeafClash,
  detail: [],
  family: LawFamily.PresetEntries,
  subject: 'a-rule',
};

const buildFile = (path: string, settings: YamlValue, format: FileFormat): UnitFile => ({
  body: {
    kind: FileBodyKind.Settings,
    settings,
  },
  format,
  key: {
    kind: FileKeyKind.Path,
    path,
  },
});

const addFiles = (files: readonly UnitFile[]): HarnessStart => ({
  ...oneProject,
  overrides: {
    listUnitFiles: () => ({
      units: [
        {
          declined: files,
          files,
          findings: [],
          folder: '',
        },
      ],
    }),
  },
});

const PRESETS = '.droneey/constitution/presets.gen';

const buildAskingVersionControl =
  (asked: ProjectPath[]) =>
  (memory: MemoryProject): VersionControl => ({
    ...createVersionControlFake(memory),
    listIgnored: (_project, paths) => {
      asked.push(...paths);

      return [];
    },
  });

const DECLARATION = 'books:\n  - gen:code\nchapters:\n  - jtool\nexclude: []\noverrides: []\n';

const PATH_DECLARATION =
  'chapters:\n  - jtool\nexclude: []\noverrides: []\nbooks:\n  - ./node_modules/gen:code\n';

describe('generate, refusing a project', () => {
  it.each<{
    readonly condition: string;
    readonly start: HarnessStart;
    readonly summary: unknown;
  }>([
    {
      condition: 'when the folder is in no repository',
      start: {
        ...oneProject,
        isRepository: false,
      },
      summary: [
        'no-repository',
      ],
    },
    {
      condition: 'when no constitution.yaml lies at its root, only a tracked one the disk lacks',
      start: {
        files: {
          'a/constitution.yaml': DECLARATION,
        },
        tracked: [
          'constitution.yaml',
        ],
      },
      summary: [
        'no-project',
      ],
    },
    {
      condition: 'when the model refuses its input',
      start: {
        ...oneProject,
        overrides: {
          parseProjectAndLibrary: () => ({
            status: InputStatus.Refused,
            problems: [
              {
                path: 'declarations',
                problem: InputProblemCode.RootUnitMissing,
              },
            ],
          }),
        },
      },
      summary: [
        'input-refused',
      ],
    },
    {
      condition: 'when a declared book lies nowhere',
      start: {
        files: {
          'constitution.yaml': 'books:\n  - nope:code\nchapters: []\nexclude: []\noverrides: []\n',
        },
      },
      summary: [
        'book-not-found',
        [
          'constitution.yaml: nope',
        ],
        [],
      ],
    },
    {
      condition: 'when a declaration whose book lies nowhere spells a field wrong',
      start: {
        files: {
          'constitution.yaml': 'books:\n  - nope:code\nchapters: []\ndata: []\noverrides: []\n',
        },
      },
      summary: [
        'findings',
        [],
        [],
      ],
    },
    {
      condition: 'when a book is asked for again after it was read',
      start: {
        ...oneProject,
        overrides: {
          listMissingBooks: ({ declaration }) =>
            createModelQueriesFake().listMissingBooks({
              declaration,
              library: [],
            }),
        },
      },
      summary: [
        'book-not-found',
        [
          'constitution.yaml: gen',
        ],
        [],
      ],
    },
    {
      condition:
        "when a unit's book lies only in the root's folder, naming the first such unit alone",
      start: {
        ...oneProject,
        files: {
          ...oneProject.files,
          'apps/a/constitution.yaml': DECLARATION,
          'apps/b/constitution.yaml': DECLARATION,
        },
      },
      summary: [
        'book-not-found',
        [
          'apps/a/constitution.yaml: gen',
        ],
        [],
      ],
    },
    {
      condition: 'when a path a unit names holds no book',
      start: {
        ...oneProject,
        files: {
          ...oneProject.files,
          'constitution.yaml': PATH_DECLARATION,
        },
      },
      summary: [
        'findings',
        [],
        [],
      ],
    },
    {
      condition: 'when a unit finds one book at two folders',
      start: {
        ...oneProject,
        files: {
          ...oneProject.files,
          ...readGenAt('node_modules/gen'),
          'constitution.yaml': `${PATH_DECLARATION}  - gen:code\n`,
        },
      },
      summary: [
        'findings',
        [],
        [],
      ],
    },
    {
      condition: 'when a declaration fails its check',
      start: {
        ...oneProject,
        overrides: {
          checkDeclaration: () => ({
            findings: [
              finding,
            ],
            notes: [],
          }),
        },
      },
      summary: [
        'findings',
        [],
        [],
      ],
    },
    {
      condition: 'when a book writes into the temp folder',
      start: addFiles([
        buildFile('.droneey/constitution/presets.gen/.tmp/x.json', new Map(), FileFormat.Json),
      ]),
      summary: [
        'path-written-twice',
        [
          '.droneey/constitution/presets.gen/.tmp/x.json',
        ],
        [],
      ],
    },
    {
      condition: 'when a root file is a link',
      start: {
        ...oneProject,
        links: [
          'jtool.json',
        ],
      },
      summary: [
        'path-outside',
        [
          'jtool.json',
        ],
        [],
      ],
    },
    {
      condition: 'when a generated file copies a book the library lacks',
      start: addFiles([
        buildCopy(`${PRESETS}/x.txt`, 'nope', 'book.yaml'),
      ]),
      summary: [
        'unrenderable',
        [
          `${PRESETS}/x.txt`,
        ],
        [],
      ],
    },
    {
      condition: 'when a generated file copies a text its book lacks',
      start: addFiles([
        buildCopy(`${PRESETS}/x.txt`, 'gen', 'nope.txt'),
      ]),
      summary: [
        'unrenderable',
        [
          `${PRESETS}/x.txt`,
        ],
        [],
      ],
    },
    {
      condition: 'when every root file lies under an exclude',
      start: {
        ...oneProject,
        overrides: {
          checkIsExcluded: () => true,
        },
      },
      summary: [
        'path-outside',
        [
          '.jtoolrc',
          '.ttoolignore',
          'jtool.json',
          'pyproject.toml',
        ],
        [],
      ],
    },
    {
      condition: 'when a generated file holds what its format cannot',
      start: addFiles([
        buildFile('.droneey/constitution/presets.gen/x.toml', [], FileFormat.Toml),
      ]),
      summary: [
        'unrenderable',
        [
          '.droneey/constitution/presets.gen/x.toml',
        ],
        [],
      ],
    },
    {
      condition: 'when a root file to create holds what its format cannot',
      start: addFiles([
        buildFile(
          'x.ini',
          [
            1,
          ],
          FileFormat.Ini,
        ),
      ]),
      summary: [
        'unrenderable',
        [
          'x.ini',
        ],
        [],
      ],
    },
    {
      condition: 'when a root file cannot be read',
      start: {
        ...oneProject,
        files: {
          ...oneProject.files,
          'pyproject.toml': '[[[',
        },
      },
      summary: [
        'root-file-unreadable',
        [
          'pyproject.toml',
        ],
        [],
      ],
    },
    {
      condition: 'when two root files cannot take their edits',
      start: {
        ...oneProject,
        files: {
          ...oneProject.files,
          '.jtoolrc': '[]\n',
          'jtool.json': '[]\n',
        },
      },
      summary: [
        'root-file-uneditable',
        [
          '.jtoolrc',
          'jtool.json',
        ],
        [
          [],
          [],
        ],
      ],
    },
    {
      condition: 'when a YAML root file would change',
      start: {
        ...addFiles([
          buildFile(
            'ci.yaml',
            new Map([
              [
                'a',
                1,
              ],
            ]),
            FileFormat.Yaml,
          ),
        ]),
        files: {
          ...oneProject.files,
          'ci.yaml': 'a: 2\n',
        },
      },
      summary: [
        'root-file-uneditable',
        [
          'ci.yaml',
        ],
        [
          [
            {
              k: 'a',
            },
          ],
        ],
      ],
    },
  ])('should refuse it $condition', ({ start, summary }) => {
    // Act
    const checked = createPresetsHarness(start).check();

    // Assert
    expect(summarize(checked)).toStrictEqual(summary);
  });
});

describe('generate, on the cases a review reproduced', () => {
  it.each<{
    readonly condition: string;
    readonly start: HarnessStart;
    readonly summary: unknown;
  }>([
    {
      condition: 'when a synced folder is a link out of the project (protocol #1, code #4)',
      start: {
        ...oneProject,
        links: [
          '.droneey/constitution/presets.gen',
        ],
      },
      summary: [
        'path-outside',
        [
          '.droneey/constitution/presets.gen',
        ],
        [],
      ],
    },
    {
      condition: 'when a root path holds a folder (code #5)',
      start: {
        ...oneProject,
        files: {
          ...oneProject.files,
          '.jtoolrc/x': 'x',
        },
      },
      summary: [
        'root-file-unreadable',
        [
          '.jtoolrc',
        ],
        [],
      ],
    },
    {
      condition: 'when a lines file holds the markers of an unresolved merge (protocol #6)',
      start: {
        ...oneProject,
        files: {
          ...oneProject.files,
          '.ttoolignore': '<<<<<<< HEAD\n/.venv/**\n=======\n/dist/**\n>>>>>>> b\n',
        },
      },
      summary: [
        'root-file-unreadable',
        [
          '.ttoolignore',
        ],
        [],
      ],
    },
    {
      condition: 'when a Markdown file holds the markers of an unresolved merge (protocol #6)',
      start: {
        ...addFiles([
          buildFile(
            'NOTES.md',
            [
              'a',
            ],
            FileFormat.Markdown,
          ),
        ]),
        files: {
          ...oneProject.files,
          'NOTES.md': '<<<<<<< HEAD\na\n=======\nb\n>>>>>>> b\n',
        },
      },
      summary: [
        'root-file-unreadable',
        [
          'NOTES.md',
        ],
        [],
      ],
    },
    {
      condition: 'when a root file holds more than the read bound (outside-read-bounded)',
      start: {
        ...oneProject,
        files: {
          ...oneProject.files,
          '.jtoolrc': ' '.repeat(MAX_TEXT_BYTES + 1),
        },
      },
      summary: [
        'file-too-large',
        [
          '.jtoolrc',
        ],
        [],
      ],
    },
  ])('should refuse it $condition', ({ start, summary }) => {
    // Act
    const checked = createPresetsHarness(start).check();

    // Assert
    expect(summarize(checked)).toStrictEqual(summary);
  });

  it('should let a defect through when a port fails otherwise than by the read bound', () => {
    // Arrange
    const defect = new Error('broken');
    const harness = createPresetsHarness({
      ...oneProject,
      overrides: {
        listUnitFiles: () => {
          throw defect;
        },
      },
    });

    // Act
    const check = (): unknown => harness.check();

    // Assert
    expect(check).toThrow(defect);
  });
});

describe('generate, reading a project', () => {
  it("should fill a unit's program path with the vendored program's folder when a book names it", () => {
    // Arrange
    const harness = createPresetsHarness({
      ...oneProject,
      overrides: {
        listUnitFiles: ({ programPath }) => ({
          units: [
            {
              declined: [],
              files: [
                buildFile(`${PRESETS}/p.txt`, programPath, FileFormat.Text),
              ],
              findings: [],
              folder: '',
            },
          ],
        }),
      },
    });

    // Act
    harness.write();

    // Assert
    expect(harness.memory.files.get(`${PRESETS}/p.txt`)).toBe(
      '.droneey/constitution/vendor/program',
    );
  });

  it('should read the declarations on the disk alone when git tracks one the disk lacks', () => {
    // Act
    const checked = createPresetsHarness({
      ...addFiles([]),
      tracked: [
        'a/constitution.yaml',
      ],
    }).check();

    // Assert
    expect(summarize(checked)).toStrictEqual([
      `extra ${PRESETS}/jtool/jtool.json`,
      `extra ${PRESETS}/jtool/old.json`,
      `extra ${PRESETS}/jtool/resolve.json`,
    ]);
  });

  it('should ask git about the synced files the CLI does not own when it looks for extras', () => {
    // Arrange
    const asked: ProjectPath[] = [];
    const harness = createPresetsHarness({
      ...oneProject,
      buildVersionControl: buildAskingVersionControl(asked),
    });

    // Act
    harness.check();

    // Assert
    expect(asked).toStrictEqual([
      buildPath(`${PRESETS}/jtool/old.json`),
    ]);
  });
});
