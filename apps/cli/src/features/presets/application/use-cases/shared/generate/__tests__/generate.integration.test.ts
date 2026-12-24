import { describe, expect, it } from 'bun:test';

import type { UnitFile } from '@droneey/constitution-model';
import { FileFormat, InputProblemCode, InputStatus } from '@droneey/constitution-model';

import { finding } from '#/__tests__/finding.fixtures';

import { MAX_TEXT_BYTES } from '../../../../../domain/generation/errors';
import {
  buildCopy,
  buildSettings,
  buildUnit,
} from '../../../../../domain/generation/value-objects/__tests__/units.fixtures';
import type { ProjectPath } from '../../../../../domain/shared/value-objects';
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
      refusal: 'findings',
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
      condition:
        "when a unit's book lies only in the root's folder, naming the first such unit alone",
      refusal: 'book-not-found apps/a/constitution.yaml: gen',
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
      condition: 'when a book writes into the temp folder',
      refusal: `path-written-twice ${GEN}/.tmp/x.json`,
      start: addFile(buildSettings(`${GEN}/.tmp/x.json`, readTree('{}'))),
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
      condition: 'when a synced folder is a link out of the project (protocol #1, code #4)',
      refusal: `path-outside ${GEN}`,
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
      condition: 'when a root path holds a folder (code #5)',
      refusal: 'root-file-unreadable .jtoolrc',
      start: buildOneProject({
        '.jtoolrc/x': 'x',
      }),
    },
    {
      condition: 'when a Markdown file holds the markers of an unresolved merge (protocol #6)',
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
  it("should fill a unit's program path with the vendored program's folder when a book names it", () => {
    // Arrange
    const harness = createPresetsHarness({
      ...oneProject,
      overrides: {
        listUnitFiles: ({ programPath }) => ({
          units: [
            buildUnit('', [
              buildSettings(`${GEN}/p.txt`, programPath, FileFormat.Text),
            ]),
          ],
        }),
      },
    });

    // Act
    harness.write();

    // Assert
    expect(harness.memory.files.get(`${GEN}/p.txt`)).toBe('.droneey/constitution/vendor/program');
  });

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
    expect(asked.map(String)).toStrictEqual([
      `${GEN}/jtool/old.json`,
    ]);
  });
});
