import { describe, expect, it } from 'bun:test';

import type { WrittenUnit } from '@droneey/constitution-model';
import { FileFormat } from '@droneey/constitution-model';

import { RefusalCode } from '../../../shared/value-objects';
import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { readTree } from '../../../shared/value-objects/__tests__/tree.fixtures';
import { PlanStatus } from '..';
import { GenerationPlan } from '../generation-plan.value-object';
import { buildCopy, buildSettings, buildUnit } from './units.fixtures';

const PRESETS = '.droneey/constitution/presets.gen';

interface Question {
  readonly excluded?: readonly string[];
  readonly onDisk?: readonly string[];
  readonly units: readonly WrittenUnit[];
}

const plan = ({
  excluded = [],
  onDisk = [
    PRESETS,
  ],
  units,
}: Question): ReturnType<typeof GenerationPlan.create> =>
  GenerationPlan.create({
    checkIsExcluded: (path) => excluded.includes(path),
    readCopy: (unit, reference) =>
      unit === buildPath('') && reference.path === 'a.js' ? 'export {};\n' : undefined,
    generatedFolders: onDisk.map(buildPath),
    units,
  });

describe('GenerationPlan.create', () => {
  it.each<
    Question & {
      readonly code: RefusalCode;
      readonly condition: string;
      readonly paths: readonly string[];
    }
  >([
    {
      code: RefusalCode.PathOutside,
      condition: "when a generated path leaves its unit's folder",
      paths: [
        '.droneey/constitution/x.json',
      ],
      units: [
        buildUnit('', [
          buildSettings(`${PRESETS}/../x.json`, new Map()),
        ]),
      ],
    },
    {
      code: RefusalCode.PathOutside,
      condition: 'when a book writes into the temp folder',
      paths: [
        `${PRESETS}/.tmp/a.json`,
      ],
      units: [
        buildUnit('', [
          buildSettings(`${PRESETS}/.tmp/a.json`, new Map()),
        ]),
      ],
    },
    {
      code: RefusalCode.Unrenderable,
      condition: 'when a generated file and a root file copy what is no text of its book',
      paths: [
        `${PRESETS}/b.png`,
        'b.png',
      ],
      units: [
        buildUnit('', [
          buildCopy('b.png', 'gen', 'b.png'),
          buildCopy(`${PRESETS}/b.png`, 'gen', 'b.png'),
        ]),
      ],
    },
    {
      code: RefusalCode.PathOutside,
      condition: "when a root path of the project's unit and one of a unit below leave the project",
      paths: [
        '../x.json',
        'u/../../x.json',
      ],
      units: [
        buildUnit('', [
          buildSettings('../x.json', new Map()),
        ]),
        buildUnit('u', [
          buildSettings('../../x.json', new Map()),
        ]),
      ],
    },
    {
      code: RefusalCode.PathOutside,
      condition: 'when a root path lies under an exclude, in a generated folder and under .droneey',
      excluded: [
        'd.json',
      ],
      paths: [
        '.droneey/x.json',
        'd.json',
        'u/s/y.json',
      ],
      onDisk: [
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
    {
      code: RefusalCode.PathWrittenTwice,
      condition: 'when a unit writes a file where another of its files needs a folder',
      paths: [
        `${PRESETS}/a`,
        'tool.json',
      ],
      units: [
        buildUnit('', [
          buildSettings(`${PRESETS}/a/b/c.json`, new Map()),
          buildSettings(`${PRESETS}/a`, new Map()),
          buildSettings(`${PRESETS}/ab.json`, new Map()),
          buildSettings('tool.json', new Map()),
          buildSettings('tool.json/b.json', new Map()),
        ]),
      ],
    },
    {
      code: RefusalCode.PathWrittenTwice,
      condition: 'when a unit writes one generated path twice',
      paths: [
        `${PRESETS}/a.json`,
      ],
      units: [
        buildUnit('', [
          buildSettings(`${PRESETS}/a.json`, new Map()),
          buildSettings(`${PRESETS}/a.json`, new Map()),
        ]),
      ],
    },
    {
      code: RefusalCode.PathWrittenTwice,
      condition: 'when two units write one root path',
      paths: [
        'u/a.json',
      ],
      units: [
        buildUnit('', [
          buildSettings('u/a.json', new Map()),
        ]),
        buildUnit('u', [
          buildSettings('a.json', new Map()),
        ]),
      ],
    },
  ])('should refuse the project $condition', ({ code, paths, ...question }) => {
    // Act
    const planned = plan(question);

    // Assert
    expect(planned).toStrictEqual({
      status: PlanStatus.Refused,
      refusal: {
        code,
        findings: [],
        leaves: [],
        paths,
      },
    });
  });

  it('should plan the generated files, a copy as text whatever its extension, when every file is written', () => {
    // Act
    const planned = plan({
      units: [
        buildUnit('', [
          buildSettings(`${PRESETS}/a.json`, readTree('{a: 1}')),
          buildCopy(`${PRESETS}/copied.json`, 'gen', 'a.js'),
        ]),
      ],
    });

    // Assert
    expect(planned).toStrictEqual({
      status: PlanStatus.Planned,
      plan: {
        generated: [
          {
            content: readTree('{a: 1}'),
            format: FileFormat.Json,
            path: buildPath(`${PRESETS}/a.json`),
            unit: buildPath(''),
          },
          {
            content: 'export {};\n',
            format: FileFormat.Text,
            path: buildPath(`${PRESETS}/copied.json`),
            unit: buildPath(''),
          },
        ],
        roots: [],
      },
    });
  });

  it('should plan a file whose folder only a declined file names when no other rule writes that one', () => {
    // Act
    const { status } = plan({
      units: [
        buildUnit(
          '',
          [
            buildSettings('tool.json/b.json', new Map()),
          ],
          [
            buildSettings('tool.json', new Map()),
          ],
        ),
      ],
    });

    // Assert
    expect(status).toBe(PlanStatus.Planned);
  });

  it('should plan each root path a unit names in its files, its declined files or both once, and no declined file that is generated or excluded', () => {
    // Act
    const planned = plan({
      excluded: [
        '.jtoolrc',
      ],
      units: [
        buildUnit(
          '',
          [
            buildSettings('a.json', readTree('{a: 1}')),
            buildSettings('b.json', readTree('{c: 3}')),
          ],
          [
            buildSettings('a.json', readTree('{b: 2}')),
            buildSettings('gone.json', readTree('{g: 1}')),
            buildSettings('.jtoolrc', readTree('{nested: false}')),
            buildSettings(`${PRESETS}/off.json`, readTree('{o: 1}')),
            buildSettings(`${PRESETS}/../x.json`, new Map()),
          ],
        ),
      ],
    });

    // Assert
    expect(planned).toStrictEqual({
      status: PlanStatus.Planned,
      plan: {
        generated: [],
        roots: [
          {
            answer: readTree('{a: 1}'),
            declined: readTree('{b: 2}'),
            format: FileFormat.Json,
            path: buildPath('a.json'),
            unit: buildPath(''),
          },
          {
            answer: readTree('{c: 3}'),
            declined: undefined,
            format: FileFormat.Json,
            path: buildPath('b.json'),
            unit: buildPath(''),
          },
          {
            answer: undefined,
            declined: readTree('{g: 1}'),
            format: FileFormat.Json,
            path: buildPath('gone.json'),
            unit: buildPath(''),
          },
        ],
      },
    });
  });
});
