import { describe, expect, it } from 'bun:test';

import type { WrittenUnit, YamlValue } from '@droneey/constitution-model';
import { FileFormat, KEYED_ITEM_TAG } from '@droneey/constitution-model';

import { pathOf } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { GenerationPlan } from '../generation-plan.value-object';
import { RefusalCode } from '../refusal.value-object';
import { copyAt, defaultAt, settingsAt, unitOf } from './units.fixtures';

const PRESETS = '.droneey/constitution/presets.gen';

interface Question {
  readonly synced?: readonly string[];
  readonly underData?: readonly string[];
  readonly units: readonly WrittenUnit[];
}

const plan = ({
  underData = [],
  synced = [
    PRESETS,
  ],
  units,
}: Question): ReturnType<typeof GenerationPlan.of> =>
  GenerationPlan.of({
    checkIsUnderData: (path) => underData.includes(path),
    readCopy: (reference) => (reference.path === 'a.js' ? 'export {};\n' : undefined),
    syncedFolders: synced.map(pathOf),
    units,
  });

const refusalOf = (question: Question): readonly unknown[] => {
  const planned = plan(question);

  return planned.isPlanned
    ? []
    : [
        planned.refusal.code,
        planned.refusal.paths,
      ];
};

const rootsOf = (question: Question): readonly unknown[] => {
  const planned = plan(question);

  return planned.isPlanned
    ? planned.plan.roots.map(({ answer, declined, format, path, unit }) => ({
        answer,
        declined,
        format,
        path,
        unit,
      }))
    : [];
};

const listGenerated = (question: Question): readonly unknown[] => {
  const planned = plan(question);

  return planned.isPlanned ? planned.plan.generated : [];
};

const map = (key: string, held: YamlValue): YamlValue =>
  new Map([
    [
      key,
      held,
    ],
  ]);

describe('GenerationPlan.of refusals', () => {
  it.each<{
    readonly code: RefusalCode;
    readonly condition: string;
    readonly paths: readonly string[];
    readonly question: Question;
  }>([
    {
      code: RefusalCode.PathOutside,
      condition: "when a generated path leaves its unit's folder",
      paths: [
        '.droneey/constitution/x.json',
      ],
      question: {
        units: [
          unitOf('', [
            settingsAt(`${PRESETS}/../x.json`, new Map()),
          ]),
        ],
      },
    },
    {
      code: RefusalCode.PathWrittenTwice,
      condition: 'when a book writes into the temp folder',
      paths: [
        `${PRESETS}/.tmp/a.json`,
      ],
      question: {
        units: [
          unitOf('', [
            settingsAt(`${PRESETS}/.tmp/a.json`, new Map()),
          ]),
        ],
      },
    },
    {
      code: RefusalCode.DefaultUnderPresets,
      condition: 'when a generated file is a whole default',
      paths: [
        `${PRESETS}/a.md`,
      ],
      question: {
        units: [
          unitOf('', [
            defaultAt(`${PRESETS}/a.md`, 'x'),
          ]),
        ],
      },
    },
    {
      code: RefusalCode.DefaultUnderPresets,
      condition: 'when a keyed item of a generated file holds a default',
      paths: [
        `${PRESETS}/a.json`,
      ],
      question: {
        units: [
          unitOf('', [
            settingsAt(
              `${PRESETS}/a.json`,
              map('l', [
                {
                  tag: KEYED_ITEM_TAG,
                  value: new Map<string, YamlValue>([
                    [
                      'field',
                      'n',
                    ],
                    [
                      'item',
                      new Map<string, YamlValue>([
                        [
                          'n',
                          'x',
                        ],
                        [
                          's',
                          {
                            tag: 'default',
                            value: 1,
                          },
                        ],
                      ]),
                    ],
                  ]),
                },
              ]),
            ),
          ]),
        ],
      },
    },
    {
      code: RefusalCode.Unrenderable,
      condition: 'when a copied file is no text of its book',
      paths: [
        `${PRESETS}/b.png`,
      ],
      question: {
        units: [
          unitOf('', [
            copyAt(`${PRESETS}/b.png`, 'gen', 'b.png'),
          ]),
        ],
      },
    },
    {
      code: RefusalCode.Unrenderable,
      condition: 'when a root file copies what is no text of its book',
      paths: [
        'b.png',
      ],
      question: {
        units: [
          unitOf('', [
            copyAt('b.png', 'gen', 'b.png'),
          ]),
        ],
      },
    },
    {
      code: RefusalCode.PathOutside,
      condition: 'when a root path leaves the project',
      paths: [
        '../x.json',
      ],
      question: {
        units: [
          unitOf('', [
            settingsAt('../x.json', new Map()),
          ]),
        ],
      },
    },
    {
      code: RefusalCode.PathOutside,
      condition: 'when a root path lies under data, in a synced folder and under .droneey',
      paths: [
        '.droneey/x.json',
        'd.json',
        'u/.droneey/constitution/presets.gen/y.json',
      ],
      question: {
        underData: [
          'd.json',
        ],
        synced: [
          PRESETS,
          `u/${PRESETS}`,
        ],
        units: [
          unitOf('', [
            settingsAt('d.json', new Map()),
            settingsAt('.droneey/x.json', new Map()),
            settingsAt(`u/${PRESETS}/y.json`, new Map()),
          ]),
        ],
      },
    },
    {
      code: RefusalCode.PathWrittenTwice,
      condition: 'when two units write one root path',
      paths: [
        'u/a.json',
      ],
      question: {
        units: [
          unitOf('', [
            settingsAt('u/a.json', new Map()),
          ]),
          unitOf('u', [
            settingsAt('a.json', new Map()),
          ]),
        ],
      },
    },
  ])('should refuse the project $condition', ({ code, paths, question }) => {
    // Act
    const refusal = refusalOf(question);

    // Assert
    expect(refusal).toStrictEqual([
      code,
      paths,
    ]);
  });
});

describe('GenerationPlan.of plans', () => {
  it('should plan the generated files, and skip a unit read from no folder, when every file is written', () => {
    // Act
    const generated = listGenerated({
      units: [
        unitOf('', [
          settingsAt(`${PRESETS}/a.json`, map('a', 1)),
          copyAt(`${PRESETS}/a.js`, 'gen', 'a.js'),
        ]),
        unitOf('/x', [
          settingsAt('b.json', new Map()),
        ]),
      ],
    });

    // Assert
    expect(generated).toStrictEqual([
      {
        content: map('a', 1),
        format: FileFormat.Json,
        path: pathOf(`${PRESETS}/a.json`),
        unit: pathOf(''),
      },
      {
        content: 'export {};\n',
        format: FileFormat.Text,
        path: pathOf(`${PRESETS}/a.js`),
        unit: pathOf(''),
      },
    ]);
  });

  it('should plan each root path a unit names in its files, its declined files or both once, and no declined generated file', () => {
    // Act
    const roots = rootsOf({
      units: [
        unitOf(
          '',
          [
            settingsAt('a.json', map('a', 1)),
            defaultAt('AGENTS.md', 'x'),
          ],
          [
            settingsAt('a.json', map('b', 2)),
            settingsAt('gone.json', map('g', 1)),
            settingsAt(`${PRESETS}/off.json`, map('o', 1)),
            settingsAt(`${PRESETS}/../x.json`, new Map()),
          ],
        ),
      ],
    });

    // Assert
    expect(roots).toStrictEqual([
      {
        answer: map('a', 1),
        declined: map('b', 2),
        format: FileFormat.Json,
        path: 'a.json',
        unit: '',
      },
      {
        answer: {
          tag: 'default',
          value: 'x',
        },
        declined: undefined,
        format: FileFormat.Text,
        path: 'AGENTS.md',
        unit: '',
      },
      {
        answer: undefined,
        declined: map('g', 1),
        format: FileFormat.Json,
        path: 'gone.json',
        unit: '',
      },
    ]);
  });

  it("should write a unit's temp folder under its presets folder when asked", () => {
    // Act
    const folders = [
      GenerationPlan.tempFolderOf(pathOf('')),
      GenerationPlan.tempFolderOf(pathOf('u')),
    ];

    // Assert
    expect(folders).toStrictEqual([
      pathOf(`${PRESETS}/.tmp`),
      pathOf(`u/${PRESETS}/.tmp`),
    ]);
  });
});

describe('GenerationPlan.of, after the review of 2026-11-28', () => {
  it("should write a copy as text whatever its name's extension when a book copies a file (code #1)", () => {
    // Act
    const formats = listGenerated({
      units: [
        unitOf('', [
          copyAt(`${PRESETS}/rules/a.json`, 'gen', 'a.js'),
        ]),
      ],
    }).map((file) => Reflect.get(new Object(file), 'format'));

    // Assert
    expect(formats).toStrictEqual([
      FileFormat.Text,
    ]);
  });

  it('should leave out a file only declined rules name when it lies under data (protocol #4)', () => {
    // Act
    const roots = rootsOf({
      underData: [
        '.jtoolrc',
      ],
      units: [
        unitOf(
          '',
          [],
          [
            settingsAt('.jtoolrc', map('nested', false)),
          ],
        ),
      ],
    });

    // Assert
    expect(roots).toStrictEqual([]);
  });
});
