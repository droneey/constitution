import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';
import { KEYED_ITEM_TAG } from '@droneey/constitution-model';

import { DifferenceKind } from '../../../drift/value-objects';
import type { LeafPath } from '../../../shared/value-objects';
import { LeafPath as Leaves } from '../../../shared/value-objects';
import { TreeStatus } from '..';
import type { CurrentTree } from '../root-file-target.value-object';
import { RootFileTarget } from '../root-file-target.value-object';

const map = (
  ...entries: readonly (readonly [
    string,
    YamlValue,
  ])[]
): YamlValue => new Map(entries);

const buildKeyed = (field: string, keyedItem: YamlValue): YamlValue => ({
  tag: KEYED_ITEM_TAG,
  value: map(
    [
      'field',
      field,
    ],
    [
      'item',
      keyedItem,
    ],
  ),
});

const buildPresent = (tree: YamlValue): CurrentTree => ({
  status: TreeStatus.Present,
  tree,
});

const readAt = (...keys: readonly string[]): LeafPath =>
  keys.map((k) => ({
    k,
  }));

const buildItem = (list: string, listed: YamlValue): LeafPath => [
  ...readAt(list),
  {
    i: listed,
  },
];

interface TargetCase {
  readonly answer: YamlValue | undefined;
  readonly condition: string;
  readonly current: CurrentTree;
  readonly declined?: readonly {
    readonly leaf: LeafPath;
    readonly value: YamlValue;
  }[];
  readonly left?: readonly LeafPath[];
  readonly reports?: readonly (readonly [
    DifferenceKind,
    LeafPath,
  ])[];
  readonly tree: YamlValue;
}

const writeReports = (
  reports: readonly (readonly [
    DifferenceKind,
    LeafPath,
  ])[],
): readonly string[] =>
  reports.map(([kind, leaf]) => `${kind} ${Leaves.writeKey(leaf)}`).toSorted();

const runTarget = ({ answer, current, declined = [] }: TargetCase): readonly unknown[] => {
  const target = RootFileTarget.decideTarget({
    answer,
    current,
    declined: Map.groupBy(declined, ({ leaf }) => Leaves.writeKey(leaf)),
  });

  return [
    target.tree,
    writeReports(
      target.reports.map(
        ({ kind, leaf }) =>
          [
            kind,
            leaf,
          ] as const,
      ),
    ),
    target.left.map(Leaves.writeKey),
  ];
};

const buildExpected = ({ left = [], reports = [], tree }: TargetCase): readonly unknown[] => [
  tree,
  writeReports(reports),
  left.map(Leaves.writeKey),
];

const cases: readonly TargetCase[] = [
  {
    answer: map([
      'a',
      1,
    ]),
    condition: 'when the file is absent',
    current: {
      status: TreeStatus.Absent,
    },
    reports: [
      [
        DifferenceKind.Missing,
        readAt('a'),
      ],
    ],
    tree: map([
      'a',
      1,
    ]),
  },
  {
    answer: undefined,
    condition: 'when the file and its answer are absent',
    current: {
      status: TreeStatus.Absent,
    },
    tree: undefined,
  },
  {
    answer: map([
      'a',
      1,
    ]),
    condition: "when the owned leaf already holds the books' value",
    current: buildPresent(
      map(
        [
          'a',
          1,
        ],
        [
          'p',
          2,
        ],
      ),
    ),
    tree: map(
      [
        'a',
        1,
      ],
      [
        'p',
        2,
      ],
    ),
  },
  {
    answer: map([
      'a',
      1,
    ]),
    condition: 'when the project holds another value',
    current: buildPresent(
      map([
        'a',
        5,
      ]),
    ),
    reports: [
      [
        DifferenceKind.Overwrite,
        readAt('a'),
      ],
    ],
    tree: map([
      'a',
      1,
    ]),
  },
  {
    answer: map([
      'a',
      2,
    ]),
    condition: 'when a book bump changes the value the file holds',
    current: buildPresent(
      map([
        'a',
        1,
      ]),
    ),
    reports: [
      [
        DifferenceKind.Overwrite,
        readAt('a'),
      ],
    ],
    tree: map([
      'a',
      2,
    ]),
  },
  {
    answer: map([
      't',
      map(
        [
          'a',
          1,
        ],
        [
          'e',
          map(),
        ],
      ),
    ]),
    condition: 'when a whole subtree is absent',
    current: buildPresent(map()),
    reports: [
      [
        DifferenceKind.Missing,
        readAt('t', 'a'),
      ],
    ],
    tree: map([
      't',
      map(
        [
          'a',
          1,
        ],
        [
          'e',
          map(),
        ],
      ),
    ]),
  },
  {
    answer: map(
      [
        'e',
        map(),
      ],
      [
        'l',
        [],
      ],
    ),
    condition: 'when the books set an empty map and list the file lacks',
    current: buildPresent(map()),
    tree: map(),
  },
  {
    answer: map([
      'extends',
      [
        './g.json',
      ],
    ]),
    condition: 'when the project holds a text where the books hold a list',
    current: buildPresent(
      map([
        'extends',
        'x',
      ]),
    ),
    reports: [
      [
        DifferenceKind.Overwrite,
        buildItem('extends', './g.json'),
      ],
    ],
    tree: map([
      'extends',
      [
        './g.json',
      ],
    ]),
  },
  {
    answer: map([
      't',
      map([
        'a',
        1,
      ]),
    ]),
    condition: 'when the project holds a text where the books hold a map',
    current: buildPresent(
      map([
        't',
        'x',
      ]),
    ),
    reports: [
      [
        DifferenceKind.Overwrite,
        readAt('t', 'a'),
      ],
    ],
    tree: map([
      't',
      map([
        'a',
        1,
      ]),
    ]),
  },
  {
    answer: 'book\n',
    condition: "when a book bump changes a whole text's value",
    current: buildPresent('old\n'),
    reports: [
      [
        DifferenceKind.Overwrite,
        [],
      ],
    ],
    tree: 'book\n',
  },
  {
    answer: map(),
    declined: [
      {
        leaf: readAt('a'),
        value: 1,
      },
      {
        leaf: readAt('b'),
        value: 1,
      },
      {
        leaf: readAt('c'),
        value: 1,
      },
    ],
    condition: 'when declined leaves hold, change and lack their declined value',
    current: buildPresent(
      map(
        [
          'a',
          1,
        ],
        [
          'b',
          7,
        ],
      ),
    ),
    left: [
      readAt('b'),
    ],
    reports: [
      [
        DifferenceKind.Declined,
        readAt('a'),
      ],
    ],
    tree: map([
      'b',
      7,
    ]),
  },
  {
    answer: undefined,
    declined: [
      {
        leaf: buildItem('l', 'x'),
        value: 'x',
      },
    ],
    condition: 'when only declined rules name the file and a declined item is listed twice',
    current: buildPresent(
      map([
        'l',
        [
          'x',
          'p',
          'x',
        ],
      ]),
    ),
    reports: [
      [
        DifferenceKind.Declined,
        buildItem('l', 'x'),
      ],
    ],
    tree: map([
      'l',
      [
        'p',
      ],
    ]),
  },
  {
    answer: map([
      'l',
      [
        'b',
      ],
    ]),
    declined: [
      {
        leaf: buildItem('l', 'a'),
        value: 'a',
      },
      {
        leaf: readAt('z'),
        value: 1,
      },
    ],
    condition: 'when the books decline one item of a list and keep another',
    current: buildPresent(
      map([
        'l',
        [
          'a',
          'p',
          'b',
        ],
      ]),
    ),
    reports: [
      [
        DifferenceKind.Declined,
        buildItem('l', 'a'),
      ],
    ],
    tree: map([
      'l',
      [
        'p',
        'b',
      ],
    ]),
  },
  {
    answer: map([
      'l',
      [
        'a',
        'b',
        'c',
      ],
    ]),
    condition: 'when owned items are missing, doubled and out of order',
    current: buildPresent(
      map([
        'l',
        [
          'p',
          'c',
          'a',
          'c',
        ],
      ]),
    ),
    reports: [
      [
        DifferenceKind.Order,
        buildItem('l', 'a'),
      ],
      [
        DifferenceKind.Missing,
        buildItem('l', 'b'),
      ],
      [
        DifferenceKind.Order,
        buildItem('l', 'c'),
      ],
    ],
    tree: map([
      'l',
      [
        'p',
        'a',
        'b',
        'c',
      ],
    ]),
  },
  {
    answer: map([
      'l',
      [
        'a',
        'b',
      ],
    ]),
    condition: 'when an owned item precedes the one present',
    current: buildPresent(
      map([
        'l',
        [
          'p',
          'b',
        ],
      ]),
    ),
    reports: [
      [
        DifferenceKind.Missing,
        buildItem('l', 'a'),
      ],
    ],
    tree: map([
      'l',
      [
        'p',
        'a',
        'b',
      ],
    ]),
  },
  {
    answer: map([
      'l',
      [
        'a',
        '',
        'b',
        '',
        'c',
      ],
    ]),
    condition: 'when the books repeat an item and the file holds each copy in order',
    current: buildPresent(
      map([
        'l',
        [
          'a',
          '',
          'b',
          '',
          'c',
        ],
      ]),
    ),
    tree: map([
      'l',
      [
        'a',
        '',
        'b',
        '',
        'c',
      ],
    ]),
  },
  {
    answer: map([
      'l',
      [
        'a',
        '',
        'b',
        '',
        'c',
      ],
    ]),
    condition: 'when the books repeat an item and the file lacks its second copy',
    current: buildPresent(
      map([
        'l',
        [
          'a',
          '',
          'b',
          'c',
        ],
      ]),
    ),
    reports: [
      [
        DifferenceKind.Missing,
        buildItem('l', ''),
      ],
    ],
    tree: map([
      'l',
      [
        'a',
        '',
        'b',
        '',
        'c',
      ],
    ]),
  },
  {
    answer: map([
      'f',
      [
        buildKeyed(
          'name',
          map(
            [
              'name',
              'm',
            ],
            [
              'severity',
              'error',
            ],
          ),
        ),
      ],
    ]),
    condition: "when a buildKeyed item holds a project field and the project's severity",
    current: buildPresent(
      map([
        'f',
        [
          map(
            [
              'name',
              'm',
            ],
            [
              'comment',
              'ours',
            ],
            [
              'severity',
              'warn',
            ],
          ),
          map([
            'name',
            'm',
          ]),
        ],
      ]),
    ),
    reports: [
      [
        DifferenceKind.Order,
        [
          ...readAt('f'),
          {
            f: 'name',
            v: 'm',
          },
        ],
      ],
      [
        DifferenceKind.Overwrite,
        [
          ...readAt('f'),
          {
            f: 'name',
            v: 'm',
          },
          ...readAt('severity'),
        ],
      ],
    ],
    tree: map([
      'f',
      [
        map(
          [
            'name',
            'm',
          ],
          [
            'comment',
            'ours',
          ],
          [
            'severity',
            'error',
          ],
        ),
      ],
    ]),
  },
  {
    answer: map([
      'f',
      [
        buildKeyed(
          'name',
          map(
            [
              'name',
              'm',
            ],
            [
              'severity',
              'error',
            ],
          ),
        ),
      ],
    ]),
    condition: 'when a buildKeyed item is missing',
    current: buildPresent(
      map([
        'f',
        [
          map([
            'name',
            'p',
          ]),
        ],
      ]),
    ),
    reports: [
      [
        DifferenceKind.Missing,
        [
          ...readAt('f'),
          {
            f: 'name',
            v: 'm',
          },
          ...readAt('severity'),
        ],
      ],
    ],
    tree: map([
      'f',
      [
        map(
          [
            'name',
            'm',
          ],
          [
            'severity',
            'error',
          ],
        ),
        map([
          'name',
          'p',
        ]),
      ],
    ]),
  },
  {
    answer: map([
      'a',
      'x',
    ]),
    declined: [
      {
        leaf: readAt('a', 'b'),
        value: 1,
      },
    ],
    condition: 'when a declined leaf lies under a subtree the books replace',
    current: buildPresent(
      map([
        'a',
        map([
          'b',
          1,
        ]),
      ]),
    ),
    reports: [
      [
        DifferenceKind.Overwrite,
        readAt('a'),
      ],
    ],
    tree: map([
      'a',
      'x',
    ]),
  },
  {
    answer: map([
      'l',
      [
        'a',
        'b',
      ],
    ]),
    declined: [
      {
        leaf: buildItem('l', 'x'),
        value: 'x',
      },
    ],
    condition: 'when a declined item heads the list and an owned item is missing before a kept one',
    current: buildPresent(
      map([
        'l',
        [
          'x',
          'b',
        ],
      ]),
    ),
    reports: [
      [
        DifferenceKind.Declined,
        buildItem('l', 'x'),
      ],
      [
        DifferenceKind.Missing,
        buildItem('l', 'a'),
      ],
    ],
    tree: map([
      'l',
      [
        'a',
        'b',
      ],
    ]),
  },
  {
    answer: map([
      'l',
      [
        'a',
        'b',
        'c',
      ],
    ]),
    condition: 'when an owned item is missing between a kept one and a project item',
    current: buildPresent(
      map([
        'l',
        [
          'a',
          'p',
          'c',
        ],
      ]),
    ),
    reports: [
      [
        DifferenceKind.Missing,
        buildItem('l', 'b'),
      ],
    ],
    tree: map([
      'l',
      [
        'a',
        'b',
        'p',
        'c',
      ],
    ]),
  },
  {
    answer: map([
      'l',
      [
        'b',
      ],
    ]),
    declined: [
      {
        leaf: readAt('z'),
        value: 'p',
      },
      {
        leaf: readAt('l', 'x'),
        value: 'p',
      },
      {
        leaf: buildItem('m', 'p'),
        value: 'p',
      },
      {
        leaf: [
          ...readAt('l'),
          {
            f: 'n',
            v: 'q',
          },
          ...buildItem('s', 'p'),
        ],
        value: 'p',
      },
    ],
    condition:
      'when the declined values a list holds are scalars, an item of another list and an item of a nested list',
    current: buildPresent(
      map([
        'l',
        [
          'p',
          'b',
        ],
      ]),
    ),
    tree: map([
      'l',
      [
        'p',
        'b',
      ],
    ]),
  },
  {
    answer: map([
      'l',
      [
        'b',
      ],
    ]),
    declined: [
      {
        leaf: [],
        value: 'old\n',
      },
    ],
    condition: 'when the books walk a list and the declined whole text is changed',
    current: buildPresent(
      map([
        'l',
        [
          'b',
        ],
      ]),
    ),
    left: [
      [],
    ],
    tree: map([
      'l',
      [
        'b',
      ],
    ]),
  },
  {
    answer: map([
      'a',
      1,
    ]),
    declined: [
      {
        leaf: readAt('a'),
        value: 1,
      },
      {
        leaf: readAt('z'),
        value: undefined,
      },
    ],
    condition: 'when the books answer a declined leaf and a declined none is absent',
    current: buildPresent(
      map([
        'a',
        1,
      ]),
    ),
    tree: map([
      'a',
      1,
    ]),
  },
  {
    answer: undefined,
    declined: [
      {
        leaf: [],
        value: 'old\n',
      },
    ],
    condition: 'when only a declined whole text names the file',
    current: buildPresent('old\n'),
    reports: [
      [
        DifferenceKind.Declined,
        [],
      ],
    ],
    tree: '',
  },
  {
    answer: [
      'b',
    ],
    declined: [
      {
        leaf: [
          {
            i: 'x',
          },
        ],
        value: 'x',
      },
    ],
    condition: 'when the whole file is a list and the books decline one of its items',
    current: buildPresent([
      'x',
      'b',
    ]),
    reports: [
      [
        DifferenceKind.Declined,
        [
          {
            i: 'x',
          },
        ],
      ],
    ],
    tree: [
      'b',
    ],
  },
  {
    answer: undefined,
    declined: [
      {
        leaf: [
          ...readAt('a'),
          ...buildItem('l', 'x'),
        ],
        value: 'x',
      },
      {
        leaf: buildItem('m', 'x'),
        value: 'x',
      },
      {
        leaf: buildItem('n', 'x'),
        value: 'x',
      },
      {
        leaf: buildItem('n', 'y'),
        value: 'y',
      },
    ],
    condition:
      'when the books decline items of a nested list, of an absent list and two items of one list',
    current: buildPresent(
      map(
        [
          'a',
          map([
            'l',
            [
              'x',
              'p',
            ],
          ]),
        ],
        [
          'n',
          [
            'x',
            'p',
            'y',
          ],
        ],
      ),
    ),
    reports: [
      [
        DifferenceKind.Declined,
        [
          ...readAt('a'),
          ...buildItem('l', 'x'),
        ],
      ],
      [
        DifferenceKind.Declined,
        buildItem('n', 'x'),
      ],
      [
        DifferenceKind.Declined,
        buildItem('n', 'y'),
      ],
    ],
    tree: map(
      [
        'a',
        map([
          'l',
          [
            'p',
          ],
        ]),
      ],
      [
        'n',
        [
          'p',
        ],
      ],
    ),
  },
];

const readInContract = (name: string, ...keys: readonly string[]): LeafPath => [
  ...readAt('c'),
  {
    f: 'name',
    v: name,
  },
  ...readAt(...keys),
];

const buildContract = (
  name: string,
  ...fields: readonly (readonly [
    string,
    YamlValue,
  ])[]
): YamlValue =>
  map(
    [
      'name',
      name,
    ],
    ...fields,
  );

const buildWritten = (
  ...fields: readonly (readonly [
    string,
    YamlValue,
  ])[]
): YamlValue =>
  buildContract(
    'x',
    [
      'type',
      'acyclic',
    ],
    [
      'ancestors',
      [
        '*',
      ],
    ],
    ...fields,
  );

const declinedContract = [
  {
    leaf: readInContract('x', 'type'),
    value: 'acyclic',
  },
  {
    leaf: [
      ...readInContract('x', 'ancestors'),
      {
        i: '*',
      },
    ],
    value: '*',
  },
];

const buildKept = (condition: string, listed: YamlValue): TargetCase => ({
  answer: undefined,
  condition,
  current: buildPresent(
    map([
      'c',
      [
        listed,
      ],
    ]),
  ),
  declined: declinedContract,
  left: [
    readInContract('x'),
  ],
  tree: map([
    'c',
    [
      listed,
    ],
  ]),
});

const itemCases: readonly TargetCase[] = [
  {
    answer: undefined,
    condition: 'when a declined keyed item holds what was written, beside an item of the project',
    current: buildPresent(
      map([
        'c',
        [
          buildContract('p'),
          buildWritten(),
        ],
      ]),
    ),
    declined: declinedContract,
    reports: [
      [
        DifferenceKind.Declined,
        readInContract('x'),
      ],
    ],
    tree: map([
      'c',
      [
        buildContract('p'),
      ],
    ]),
  },
  {
    answer: undefined,
    condition:
      'when a declined keyed item that holds what was written is the only item of its list',
    current: buildPresent(
      map(
        [
          'c',
          [
            buildWritten(),
          ],
        ],
        [
          'r',
          1,
        ],
      ),
    ),
    declined: declinedContract,
    reports: [
      [
        DifferenceKind.Declined,
        readInContract('x'),
      ],
    ],
    tree: map([
      'r',
      1,
    ]),
  },
  {
    answer: undefined,
    condition: 'when a declined keyed item is the only item of a file that is a list',
    current: buildPresent([
      buildWritten(),
    ]),
    declined: declinedContract.map(({ leaf, value: declinedValue }) => ({
      leaf: leaf.slice(1),
      value: declinedValue,
    })),
    reports: [
      [
        DifferenceKind.Declined,
        readInContract('x').slice(1),
      ],
    ],
    tree: [],
  },
  {
    answer: map([
      'c',
      [
        buildKeyed(
          'name',
          buildContract('a', [
            'type',
            't',
          ]),
        ),
      ],
    ]),
    condition: 'when the books put an item before a declined keyed item of the same list',
    current: buildPresent(
      map([
        'c',
        [
          buildWritten(),
        ],
      ]),
    ),
    declined: declinedContract,
    reports: [
      [
        DifferenceKind.Declined,
        readInContract('x'),
      ],
      [
        DifferenceKind.Missing,
        readInContract('a', 'type'),
      ],
    ],
    tree: map([
      'c',
      [
        buildContract('a', [
          'type',
          't',
        ]),
      ],
    ]),
  },
  {
    answer: map([
      'c',
      [
        buildKeyed(
          'name',
          buildContract('x', [
            'type',
            'acyclic',
          ]),
        ),
      ],
    ]),
    condition: 'when the books still answer the keyed item a declined leaf lies in',
    current: buildPresent(
      map([
        'c',
        [
          buildWritten(),
        ],
      ]),
    ),
    declined: declinedContract.slice(1),
    reports: [
      [
        DifferenceKind.Declined,
        [
          ...readInContract('x', 'ancestors'),
          {
            i: '*',
          },
        ],
      ],
    ],
    tree: map([
      'c',
      [
        buildContract(
          'x',
          [
            'type',
            'acyclic',
          ],
          [
            'ancestors',
            [],
          ],
        ),
      ],
    ]),
  },
  {
    answer: undefined,
    condition: 'when a declined keyed item is absent',
    current: buildPresent(
      map([
        'c',
        [
          buildContract('p'),
        ],
      ]),
    ),
    declined: declinedContract,
    tree: map([
      'c',
      [
        buildContract('p'),
      ],
    ]),
  },
  {
    answer: undefined,
    condition: 'when the list of a declined keyed item is absent',
    current: buildPresent(
      map([
        'r',
        1,
      ]),
    ),
    declined: declinedContract,
    tree: map([
      'r',
      1,
    ]),
  },
  {
    answer: undefined,
    condition: 'when two declined entries wrote a key of a keyed item differently',
    current: buildPresent(
      map([
        'c',
        [
          buildWritten(),
        ],
      ]),
    ),
    declined: [
      ...declinedContract,
      {
        leaf: readInContract('x', 'type'),
        value: 'layers',
      },
    ],
    reports: [
      [
        DifferenceKind.Declined,
        readInContract('x'),
      ],
    ],
    tree: map(),
  },
  buildKept(
    'when a declined keyed item holds a key of the project',
    buildWritten([
      'own',
      1,
    ]),
  ),
  buildKept(
    'when a declined keyed item holds an empty list of the project',
    buildWritten([
      'own',
      [],
    ]),
  ),
  buildKept(
    'when the project took a written key out of a declined keyed item',
    buildContract('x', [
      'ancestors',
      [
        '*',
      ],
    ]),
  ),
  buildKept(
    'when the project renamed a written key of a declined keyed item',
    buildContract(
      'x',
      [
        'kind',
        'acyclic',
      ],
      [
        'ancestors',
        [
          '*',
        ],
      ],
    ),
  ),
  buildKept(
    'when the project changed a written value of a declined keyed item',
    buildContract(
      'x',
      [
        'type',
        'layers',
      ],
      [
        'ancestors',
        [
          '*',
        ],
      ],
    ),
  ),
  buildKept(
    'when a declined keyed item lists a written item twice',
    buildContract(
      'x',
      [
        'type',
        'acyclic',
      ],
      [
        'ancestors',
        [
          '*',
          '*',
        ],
      ],
    ),
  ),
];

describe('RootFileTarget.decideTarget', () => {
  it.each(
    [
      ...cases,
      ...itemCases,
    ].map((each) => [
      each.condition,
      each,
    ]),
  )('should give what a write makes of the file %s', (_condition, each) => {
    // Act
    const target = runTarget(each);

    // Assert
    expect(target).toStrictEqual(buildExpected(each));
  });
});

describe('RootFileTarget.decideTarget for a file it creates', () => {
  it.each<{
    readonly answer: YamlValue | undefined;
    readonly condition: string;
    readonly current: CurrentTree;
    readonly isCreated: boolean;
  }>([
    {
      answer: map([
        'a',
        1,
      ]),
      condition: 'when the file is absent and the books write it',
      current: {
        status: TreeStatus.Absent,
      },
      isCreated: true,
    },
    {
      answer: undefined,
      condition: 'when the file is absent and the books write nothing',
      current: {
        status: TreeStatus.Absent,
      },
      isCreated: false,
    },
    {
      answer: map([
        'a',
        1,
      ]),
      condition: 'when the file is present',
      current: buildPresent(
        map([
          'a',
          1,
        ]),
      ),
      isCreated: false,
    },
  ])('should create the file with no edit only $condition', ({ answer, current, isCreated }) => {
    // Act
    const target = RootFileTarget.decideTarget({
      answer,
      current,
      declined: new Map(),
    });

    // Assert
    expect([
      target.isCreated,
      target.edits,
    ]).toStrictEqual([
      isCreated,
      [],
    ]);
  });
});
