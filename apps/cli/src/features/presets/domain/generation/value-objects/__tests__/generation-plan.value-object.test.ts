import { describe, expect, it } from 'bun:test';

import type { WrittenUnit, YamlValue } from '@droneey/constitution-model';
import { FileFormat } from '@droneey/constitution-model';

import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { PlanStatus } from '..';
import { GenerationPlan } from '../generation-plan.value-object';
import { RefusalCode } from '../refusal.value-object';
import { buildCopy, buildSettings, buildUnit } from './units.fixtures';

const PRESETS = '.droneey/constitution/presets.gen';

interface Question {
  readonly excluded?: readonly string[];
  readonly synced?: readonly string[];
  readonly units: readonly WrittenUnit[];
}

const plan = ({
  excluded = [],
  synced = [
    PRESETS,
  ],
  units,
}: Question): ReturnType<typeof GenerationPlan.create> =>
  GenerationPlan.create({
    checkIsExcluded: (path) => excluded.includes(path),
    readCopy: (unit, reference) =>
      unit === buildPath('') && reference.path === 'a.js' ? 'export {};\n' : undefined,
    syncedFolders: synced.map(buildPath),
    units,
  });

const buildRefusal = (question: Question): readonly unknown[] => {
  const planned = plan(question);

  return planned.status === PlanStatus.Planned
    ? []
    : [
        planned.refusal.code,
        planned.refusal.paths,
      ];
};

const buildRoots = (question: Question): readonly unknown[] => {
  const planned = plan(question);

  return planned.status === PlanStatus.Planned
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

  return planned.status === PlanStatus.Planned ? planned.plan.generated : [];
};

const map = (key: string, held: YamlValue): YamlValue =>
  new Map([
    [
      key,
      held,
    ],
  ]);

describe('GenerationPlan.create refusals', () => {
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
          buildUnit('', [
            buildSettings(`${PRESETS}/../x.json`, new Map()),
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
          buildUnit('', [
            buildSettings(`${PRESETS}/.tmp/a.json`, new Map()),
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
          buildUnit('', [
            buildCopy(`${PRESETS}/b.png`, 'gen', 'b.png'),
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
          buildUnit('', [
            buildCopy('b.png', 'gen', 'b.png'),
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
          buildUnit('', [
            buildSettings('../x.json', new Map()),
          ]),
        ],
      },
    },
    {
      code: RefusalCode.PathOutside,
      condition: 'when a root path lies under an exclude, in a synced folder and under .droneey',
      paths: [
        '.droneey/x.json',
        'd.json',
        'u/s/y.json',
      ],
      question: {
        excluded: [
          'd.json',
        ],
        synced: [
          PRESETS,
          'u/s',
        ],
        units: [
          buildUnit('', [
            buildSettings('d.json', new Map()),
            buildSettings('.droneey/x.json', new Map()),
            buildSettings('u/s/y.json', new Map()),
          ]),
        ],
      },
    },
    {
      code: RefusalCode.PathOutside,
      condition: "when a unit's root path leaves the project",
      paths: [
        'u/../../x.json',
      ],
      question: {
        units: [
          buildUnit('u', [
            buildSettings('../../x.json', new Map()),
          ]),
        ],
      },
    },
    {
      code: RefusalCode.PathWrittenTwice,
      condition: 'when a unit writes one generated path twice',
      paths: [
        `${PRESETS}/a.json`,
      ],
      question: {
        units: [
          buildUnit('', [
            buildSettings(`${PRESETS}/a.json`, new Map()),
            buildSettings(`${PRESETS}/a.json`, new Map()),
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
          buildUnit('', [
            buildSettings('u/a.json', new Map()),
          ]),
          buildUnit('u', [
            buildSettings('a.json', new Map()),
          ]),
        ],
      },
    },
  ])('should refuse the project $condition', ({ code, paths, question }) => {
    // Act
    const refusal = buildRefusal(question);

    // Assert
    expect(refusal).toStrictEqual([
      code,
      paths,
    ]);
  });
});

describe('GenerationPlan.create plans', () => {
  it('should plan the generated files, and skip a unit read from no folder, when every file is written', () => {
    // Act
    const generated = listGenerated({
      units: [
        buildUnit('', [
          buildSettings(`${PRESETS}/a.json`, map('a', 1)),
          buildCopy(`${PRESETS}/a.js`, 'gen', 'a.js'),
        ]),
        buildUnit('/x', [
          buildSettings(`${PRESETS}/b.json`, new Map()),
        ]),
      ],
    });

    // Assert
    expect(generated).toStrictEqual([
      {
        content: map('a', 1),
        format: FileFormat.Json,
        path: buildPath(`${PRESETS}/a.json`),
        unit: buildPath(''),
      },
      {
        content: 'export {};\n',
        format: FileFormat.Text,
        path: buildPath(`${PRESETS}/a.js`),
        unit: buildPath(''),
      },
    ]);
  });

  it('should plan each root path a unit names in its files, its declined files or both once, and no declined generated file', () => {
    // Act
    const roots = buildRoots({
      units: [
        buildUnit(
          '',
          [
            buildSettings('a.json', map('a', 1)),
            buildSettings('b.json', map('c', 3)),
          ],
          [
            buildSettings('a.json', map('b', 2)),
            buildSettings('gone.json', map('g', 1)),
            buildSettings(`${PRESETS}/off.json`, map('o', 1)),
            buildSettings(`${PRESETS}/../x.json`, new Map()),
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
        answer: map('c', 3),
        declined: undefined,
        format: FileFormat.Json,
        path: 'b.json',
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
      GenerationPlan.buildTemporaryFolder(buildPath('')),
      GenerationPlan.buildTemporaryFolder(buildPath('u')),
    ];

    // Assert
    expect(folders).toStrictEqual([
      buildPath(`${PRESETS}/.tmp`),
      buildPath(`u/${PRESETS}/.tmp`),
    ]);
  });
});

describe('GenerationPlan.create, on the cases a review reproduced', () => {
  it("should write a copy as text whatever its name's extension when a book copies a file (code #1)", () => {
    // Act
    const formats = listGenerated({
      units: [
        buildUnit('', [
          buildCopy(`${PRESETS}/rules/a.json`, 'gen', 'a.js'),
        ]),
      ],
    }).map((file) => Reflect.get(new Object(file), 'format'));

    // Assert
    expect(formats).toStrictEqual([
      FileFormat.Text,
    ]);
  });

  it('should leave out a file only declined rules name when it lies under an exclude (protocol #4)', () => {
    // Act
    const roots = buildRoots({
      excluded: [
        '.jtoolrc',
      ],
      units: [
        buildUnit(
          '',
          [],
          [
            buildSettings('.jtoolrc', map('nested', false)),
          ],
        ),
      ],
    });

    // Assert
    expect(roots).toStrictEqual([]);
  });
});
