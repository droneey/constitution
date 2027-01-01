import { describe, expect, it } from 'bun:test';

import type { UnitFile } from '@droneey/constitution-model';
import {
  FileFormat,
  FindingCode,
  InputProblemCode,
  InputStatus,
  LawFamily,
} from '@droneey/constitution-model';

import { finding } from '#/__tests__/finding.fixtures';

import { MAX_TEXT_BYTES } from '../../../../../domain/generation/errors';
import {
  buildCopy,
  buildSettings,
  buildUnit,
} from '../../../../../domain/generation/value-objects/__tests__/units.fixtures';
import type { ProjectPath } from '../../../../../domain/shared/value-objects';
import { RefusalCode } from '../../../../../domain/shared/value-objects';
import { readTree } from '../../../../../domain/shared/value-objects/__tests__/tree.fixtures';
import type { VersionControl } from '../../../../contracts';
import type { MemoryProject } from '../../../../contracts/__tests__/memory-project.fixtures';
import { createModelQueriesFake } from '../../../../contracts/__tests__/model-queries.fake';
import { createVersionControlFake } from '../../../../contracts/__tests__/version-control.fake';
import type { HarnessStart } from '../../../__tests__/presets.fixtures';
import {
  answerFiles,
  buildOneProject,
  createPresetsHarness,
  GEN,
  readGenAt,
  summarize,
} from '../../../__tests__/presets.fixtures';
import { FailureKind, Outcome, OutcomeStatus } from '../../outcome';

const oneProject = buildOneProject();

const addFile = (file: UnitFile, onDisk: Readonly<Record<string, string>> = {}): HarnessStart => ({
  ...buildOneProject(onDisk),
  overrides: answerFiles([
    file,
  ]),
});

const buildAskingVersionControl =
  (asked: ProjectPath[]) =>
  (memory: MemoryProject): VersionControl => ({
    ...createVersionControlFake(memory),
    listIgnored: (_project, paths) => {
      asked.push(...paths);

      return [];
    },
  });

const listJudgedPresets = (outcome: Outcome<unknown>): readonly string[] =>
  outcome.status === OutcomeStatus.Failed && outcome.failure.kind === FailureKind.Refused
    ? outcome.failure.refusal.findings
        .filter(({ code }) => code === finding.code)
        .map(({ subject }) => subject)
    : [];

const DECLARATION = 'books:\n  - gen:code\nchapters:\n  - jtool\nexclude: []\noverrides: []\n';

const PATH_DECLARATION =
  'chapters:\n  - jtool\nexclude: []\noverrides: []\nbooks:\n  - ./node_modules/gen:code\n';

describe('generate, refusing a project', () => {
  it.each<{
    readonly condition: string;
    readonly refusal: string;
    readonly start: HarnessStart;
  }>([
    {
      condition: 'when the folder is in no repository',
      refusal: 'no-repository',
      start: {
        ...oneProject,
        isRepository: false,
      },
    },
    {
      condition: 'when no constitution.yaml lies at its root, only a tracked one the disk lacks',
      refusal: 'no-project',
      start: {
        files: {
          'a/constitution.yaml': DECLARATION,
        },
        tracked: [
          'constitution.yaml',
        ],
      },
    },
    {
      condition: 'when the model refuses its input',
      refusal: 'input-refused',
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
    },
    {
      condition: "when git ignores the root's declaration, a link",
      refusal: 'no-project',
      start: {
        ignored: [
          'constitution.yaml',
        ],
        links: [
          'constitution.yaml',
        ],
      },
    },
    {
      condition: "when a folder lies where git lists a unit's declaration",
      refusal: 'root-file-unreadable apps/a/constitution.yaml',
      start: {
        ...buildOneProject({
          'apps/a/constitution.yaml/x': 'x',
        }),
        tracked: [
          'apps/a/constitution.yaml',
        ],
      },
    },
    {
      condition: "when a unit's declaration is a link",
      refusal: 'root-file-unreadable apps/a/constitution.yaml',
      start: {
        ...oneProject,
        links: [
          'apps/a/constitution.yaml',
        ],
        tracked: [
          'apps/a/constitution.yaml',
        ],
      },
    },
    {
      condition: "when the root's declaration is a link",
      refusal: 'root-file-unreadable constitution.yaml',
      start: {
        links: [
          'constitution.yaml',
        ],
        tracked: [
          'constitution.yaml',
        ],
      },
    },
    {
      condition: 'when a declared book lies nowhere',
      refusal: 'book-not-found constitution.yaml: nope',
      start: {
        files: {
          'constitution.yaml': 'books:\n  - nope:code\nchapters: []\nexclude: []\noverrides: []\n',
        },
      },
    },
    {
      condition: 'when a declaration whose book lies nowhere spells a field wrong',
      refusal: 'book-not-found constitution.yaml: nope',
      start: {
        files: {
          'constitution.yaml': 'books:\n  - nope:code\nchapters: []\ndata: []\noverrides: []\n',
        },
      },
    },
    {
      condition: 'when a book is asked for again after it was read',
      refusal: 'book-not-found constitution.yaml: gen',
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
    },
    {
      condition: "when a unit's book lies only in the root's folder, naming every such unit",
      refusal: 'book-not-found apps/a/constitution.yaml: gen apps/b/constitution.yaml: gen',
      start: buildOneProject({
        'apps/a/constitution.yaml': DECLARATION,
        'apps/b/constitution.yaml': DECLARATION,
      }),
    },
    {
      condition: 'when a path a unit names holds no book',
      refusal: 'findings',
      start: buildOneProject({
        'constitution.yaml': PATH_DECLARATION,
      }),
    },
    {
      condition: 'when a unit finds one book at two folders',
      refusal: 'findings',
      start: buildOneProject({
        ...readGenAt('node_modules/gen'),
        'constitution.yaml': `${PATH_DECLARATION}  - gen:code\n`,
      }),
    },
    {
      condition: 'when a declaration fails its check',
      refusal: 'findings',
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
    },
    {
      condition: 'when a book writes a file in place of the temp folder',
      refusal: `path-outside ${GEN}/.tmp`,
      start: addFile(buildSettings(`${GEN}/.tmp`, readTree('{}'))),
    },
    {
      condition: 'when a book writes into the temp folder',
      refusal: `path-outside ${GEN}/.tmp/x.json`,
      start: addFile(buildSettings(`${GEN}/.tmp/x.json`, readTree('{}'))),
    },
    {
      condition: 'when a file lies in the place of the folder a write stages its files in',
      refusal: `root-file-unreadable ${GEN}/.tmp`,
      start: buildOneProject({
        [`${GEN}/.tmp`]: 'mine',
      }),
    },
    {
      condition: 'when a file lies there and the write would only take settings out',
      refusal: `root-file-unreadable ${GEN}/.tmp`,
      start: {
        files: {
          [`${GEN}/.tmp`]: 'mine',
          'constitution.yaml': 'books: []\nchapters: []\nexclude: []\noverrides: []\n',
          'tool.json': '{"a": 1}\n',
        },
        overrides: answerFiles(
          [],
          [
            buildSettings('tool.json', readTree('{a: 1}')),
          ],
        ),
      },
    },
    {
      condition: 'when a file lies there and the write would only remove what a unit left behind',
      refusal: `root-file-unreadable gone/${GEN}/.tmp`,
      start: buildOneProject({
        [`gone/${GEN}/.tmp`]: 'mine',
        [`gone/${GEN}/old.json`]: '{}\n',
      }),
    },
    {
      condition: 'when a root file is a link',
      refusal: 'path-outside jtool.json',
      start: {
        ...oneProject,
        links: [
          'jtool.json',
        ],
      },
    },
    {
      condition: 'when a generated folder is a link out of the project',
      refusal: `path-outside ${GEN} ${GEN}/.tmp ${GEN}/jtool/jtool.json ${GEN}/jtool/plugin.js ${GEN}/jtool/resolve.json`,
      start: {
        ...oneProject,
        links: [
          GEN,
        ],
      },
    },
    {
      condition: 'when every root file lies under an exclude',
      refusal: 'path-outside .jtoolrc .ttoolignore jtool.json pyproject.toml',
      start: {
        ...oneProject,
        overrides: {
          checkIsExcluded: () => true,
        },
      },
    },
    {
      condition: 'when a generated file copies a book the library lacks',
      refusal: `unrenderable ${GEN}/x.txt`,
      start: addFile(buildCopy(`${GEN}/x.txt`, 'nope', 'book.yaml')),
    },
    {
      condition: 'when a generated file copies a text its book lacks',
      refusal: `unrenderable ${GEN}/x.txt`,
      start: addFile(buildCopy(`${GEN}/x.txt`, 'gen', 'nope.txt')),
    },
    {
      condition: 'when a generated file holds what its format cannot',
      refusal: `unrenderable ${GEN}/x.toml`,
      start: addFile(buildSettings(`${GEN}/x.toml`, readTree('[]'), FileFormat.Toml)),
    },
    {
      condition: 'when a root file to create holds what its format cannot',
      refusal: 'unrenderable x.ini',
      start: addFile(buildSettings('x.ini', readTree('[1]'), FileFormat.Ini)),
    },
    {
      condition: 'when a root file cannot be read',
      refusal: 'root-file-unreadable pyproject.toml',
      start: buildOneProject({
        'pyproject.toml': '[[[',
      }),
    },
    {
      condition: 'when a root path holds a folder',
      refusal: 'root-file-unreadable .jtoolrc',
      start: buildOneProject({
        '.jtoolrc/x': 'x',
      }),
    },
    {
      condition: 'when a Markdown file holds the markers of an unresolved merge',
      refusal: 'root-file-unreadable NOTES.md',
      start: addFile(buildSettings('NOTES.md', readTree('[a]'), FileFormat.Markdown), {
        'NOTES.md': '<<<<<<< HEAD\na\n=======\nb\n>>>>>>> b\n',
      }),
    },
    {
      condition: 'when a root file holds more than the read bound (outside-read-bounded)',
      refusal: 'file-too-large .jtoolrc',
      start: buildOneProject({
        '.jtoolrc': ' '.repeat(MAX_TEXT_BYTES + 1),
      }),
    },
    {
      condition: 'when two root files cannot take their edits',
      refusal: 'root-file-uneditable .jtoolrc jtool.json [] []',
      start: buildOneProject({
        '.jtoolrc': '[]\n',
        'jtool.json': '[]\n',
      }),
    },
    {
      condition: 'when a YAML root file would change',
      refusal: 'root-file-uneditable ci.yaml [{"k":"a"}]',
      start: addFile(buildSettings('ci.yaml', readTree('{a: 1}'), FileFormat.Yaml), {
        'ci.yaml': 'a: 2\n',
      }),
    },
  ])('should refuse it $condition', ({ refusal, start }) => {
    // Act
    const checked = createPresetsHarness(start).check();

    // Assert
    expect(summarize(checked)).toBe(refusal);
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
  it('should name in one refusal all that is wrong with the declarations, one that cannot be read, a book one lacks and what others break, when several are faulty', () => {
    // Arrange
    const harness = createPresetsHarness({
      ...buildOneProject({
        'apps/a/constitution.yaml':
          'books: [nope:code]\nchapters: [nothing]\ndata: []\nexclude: []\noverrides: []\n',
        'apps/b/constitution.yaml': 'books: []\nchapters: [nothing]\nexclude: []\noverrides: []\n',
        'apps/c/constitution.yaml':
          'books: []\nchapters: []\ndata: []\nexclude: []\noverrides: []\n',
      }),
      links: [
        'apps/d/constitution.yaml',
      ],
    });

    // Act
    const checked = harness.check();

    // Assert
    expect(checked).toStrictEqual(
      Outcome.createRefused({
        code: RefusalCode.RootFileUnreadable,
        findings: [
          {
            code: FindingCode.ExtraField,
            detail: [
              'data',
            ],
            family: LawFamily.Records,
            subject: 'apps/a/constitution.yaml',
          },
          {
            code: FindingCode.NamesNothing,
            detail: [
              'declaration',
              'chapters',
              'nothing',
            ],
            family: LawFamily.Names,
            subject: 'apps/b/constitution.yaml',
          },
          {
            code: FindingCode.ExtraField,
            detail: [
              'data',
            ],
            family: LawFamily.Records,
            subject: 'apps/c/constitution.yaml',
          },
        ],
        leaves: [],
        paths: [
          'apps/a/constitution.yaml: book-not-found nope',
          'apps/d/constitution.yaml',
        ],
      }),
    );
  });

  it('should tell no finding of the presets of a unit that lacks a book, and tell those of the others, when a project is refused', () => {
    // Arrange
    const harness = createPresetsHarness({
      ...buildOneProject({
        'apps/a/constitution.yaml':
          'books: [nope:code]\nchapters: []\nexclude: []\noverrides: []\n',
        'apps/b/constitution.yaml': 'books: []\nchapters: []\nexclude: []\noverrides: []\n',
      }),
      overrides: {
        listUnitFiles: ({ declarations }) => ({
          units: declarations.map(({ folder }) => ({
            ...buildUnit(folder, []),
            findings: [
              {
                ...finding,
                subject: `the presets of ${folder}`,
              },
            ],
          })),
        }),
      },
    });

    // Act
    const checked = harness.check();

    // Assert
    expect(listJudgedPresets(checked)).toStrictEqual([
      'the presets of ',
      'the presets of apps/b',
    ]);
  });

  it("should pass over a declaration that is a link when a unit's `exclude` covers it", () => {
    // Arrange
    const link = {
      links: [
        'apps/a/constitution.yaml',
      ],
      tracked: [
        'apps/a/constitution.yaml',
      ],
    };

    // Act
    const checked = createPresetsHarness({
      ...buildOneProject({
        'constitution.yaml': DECLARATION.replace('exclude: []', 'exclude:\n  - apps/a/**'),
      }),
      ...link,
    }).check();

    // Assert
    expect(checked.status).toBe(OutcomeStatus.Done);
  });

  it.each([
    {
      condition: 'the file above it',
      declined: 'tool.json',
      written: 'tool.json/b.json',
    },
    {
      condition: 'a file below it',
      declined: 'tool.json/b.json',
      written: 'tool.json',
    },
  ])(
    'should find no difference after a write when a declined rule names $condition',
    ({ declined, written }) => {
      // Arrange
      const harness = createPresetsHarness({
        files: {
          'constitution.yaml': 'books: []\nchapters: []\nexclude: []\noverrides: []\n',
        },
        overrides: answerFiles(
          [
            buildSettings(written, readTree('{a: 1}')),
          ],
          [
            buildSettings(declined, readTree('{b: 1}')),
          ],
        ),
      });

      // Act
      const summaries = [
        harness.write(),
        harness.check(),
      ].map(summarize);

      // Assert
      expect(summaries).toStrictEqual([
        [
          written,
        ],
        [],
      ]);
    },
  );

  it.each([
    {
      condition: 'its unit',
      file: 'a',
    },
    {
      condition: 'the folder itself',
      file: `a/${GEN}`,
    },
  ])(
    'should pass over a generated folder git still lists when a file lies in the place of $condition',
    ({ file }) => {
      // Act
      const checked = createPresetsHarness({
        files: {
          [file]: 'a file',
          'constitution.yaml': 'books: []\nchapters: []\nexclude: []\noverrides: []\n',
        },
        overrides: answerFiles([]),
        tracked: [
          `a/${GEN}/old.json`,
          'a/constitution.yaml',
        ],
      }).check();

      // Assert
      expect(summarize(checked)).toStrictEqual([]);
    },
  );

  it('should read the declarations on the disk alone when git tracks one the disk lacks', () => {
    // Act
    const checked = createPresetsHarness({
      ...oneProject,
      overrides: answerFiles([]),
      tracked: [
        'a/constitution.yaml',
      ],
    }).check();

    // Assert
    expect(summarize(checked)).toStrictEqual([
      `extra ${GEN}/jtool/jtool.json`,
      `extra ${GEN}/jtool/old.json`,
      `extra ${GEN}/jtool/resolve.json`,
    ]);
  });

  it("should find what a stopped write left in a unit's folder when git ignores the folder", () => {
    // Arrange
    const left = `${GEN}/.tmp/left`;
    const project = buildOneProject({
      [left]: '',
    });

    // Act
    const checked = createPresetsHarness({
      ...project,
      ignored: Object.keys(project.files).filter((path) => path.startsWith('.droneey/')),
      overrides: answerFiles([]),
    }).check();

    // Assert
    expect(summarize(checked)).toStrictEqual([
      `extra ${left}`,
    ]);
  });

  it('should ask git about the generated files the CLI does not own when it looks for extras', () => {
    // Arrange
    const asked: ProjectPath[] = [];
    const harness = createPresetsHarness({
      ...oneProject,
      buildVersionControl: buildAskingVersionControl(asked),
    });

    // Act
    harness.check();

    // Assert
    expect(asked.map(String)).toStrictEqual([
      `${GEN}/jtool/old.json`,
    ]);
  });
});
