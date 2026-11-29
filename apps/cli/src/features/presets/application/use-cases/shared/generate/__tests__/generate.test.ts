import { describe, expect, it } from 'bun:test';

import type { Finding, UnitFile, YamlValue } from '@droneey/constitution-model';
import {
  FileBodyKind,
  FileFormat,
  FileKeyKind,
  FindingCode,
  InputProblemCode,
  LawFamily,
} from '@droneey/constitution-model';

import { MAX_TEXT_BYTES } from '../../../../../domain/generation/errors';
import { createModelQueriesFake } from '../../../../contracts/__tests__/model-queries.fake';
import type { HarnessStart } from '../../../__tests__/presets.fixtures';
import {
  createPresetsHarness,
  genBook,
  readProject,
  summarize,
} from '../../../__tests__/presets.fixtures';

const bookPaths = Object.keys(genBook);

const one: HarnessStart = {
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

const fileAt = (path: string, settings: YamlValue, format: FileFormat): UnitFile => ({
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

const withFiles = (files: readonly UnitFile[]): HarnessStart => ({
  ...one,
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

const DECLARATION = 'books: [gen/_code]\nchapters: [jtool]\ndata: []\noverrides: []\n';

describe('generate, refusing a project', () => {
  it.each<{
    readonly condition: string;
    readonly start: HarnessStart;
    readonly summary: unknown;
  }>([
    {
      condition: 'when the folder is in no repository',
      start: {
        ...one,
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
        ...one,
        overrides: {
          parseProjectAndLibrary: () => ({
            isParsed: false,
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
          'constitution.yaml': 'books: [nope/_code]\nchapters: []\ndata: []\noverrides: []\n',
        },
      },
      summary: [
        'book-not-found',
        [
          'nope',
        ],
        [],
      ],
    },
    {
      condition: 'when a book is asked for again after it was read',
      start: {
        ...one,
        overrides: {
          listMissingBooks: ({ declarations }) =>
            createModelQueriesFake().listMissingBooks({
              declarations,
              library: [],
            }),
        },
      },
      summary: [
        'book-not-found',
        [
          'gen',
        ],
        [],
      ],
    },
    {
      condition: 'when a declaration fails its check',
      start: {
        ...one,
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
      start: withFiles([
        fileAt('.droneey/constitution/presets.gen/.tmp/x.json', new Map(), FileFormat.Json),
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
        ...one,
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
      condition: 'when a generated file holds what its format cannot',
      start: withFiles([
        fileAt('.droneey/constitution/presets.gen/x.toml', [], FileFormat.Toml),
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
      start: withFiles([
        fileAt(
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
        ...one,
        files: {
          ...one.files,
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
        ...one,
        files: {
          ...one.files,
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
        ...withFiles([
          fileAt(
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
          ...one.files,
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

describe('generate, after the review of 2026-11-28', () => {
  it.each<{
    readonly condition: string;
    readonly start: HarnessStart;
    readonly summary: unknown;
  }>([
    {
      condition: 'when a synced folder is a link out of the project (protocol #1, code #4)',
      start: {
        ...one,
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
        ...one,
        files: {
          ...one.files,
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
        ...one,
        files: {
          ...one.files,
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
      condition: 'when a root file holds more than the read bound (outside-read-bounded)',
      start: {
        ...one,
        files: {
          ...one.files,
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
    const harness = createPresetsHarness({
      ...one,
      overrides: {
        listUnitFiles: () => {
          throw new Error('broken');
        },
      },
    });

    // Act
    const check = (): unknown => harness.check();

    // Assert
    expect(check).toThrow('broken');
  });
});
