import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';
import { KEYED_ITEM_TAG } from '@droneey/constitution-model';

import { DifferenceKind } from '../../../drift/value-objects';
import type { LeafPath } from '../../../shared/value-objects';
import { LeafPath as Leaves } from '../../../shared/value-objects';
import type { CurrentTree } from '../root-file-target.value-object';
import { RootFileTarget } from '../root-file-target.value-object';

/** A map from its entries, in their order. */
const map = (
  ...entries: readonly (readonly [
    string,
    YamlValue,
  ])[]
): YamlValue => new Map(entries);

const fallback = (written: YamlValue): YamlValue => ({
  tag: 'default',
  value: written,
});

const keyed = (field: string, keyedItem: YamlValue): YamlValue => ({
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

const present = (tree: YamlValue): CurrentTree => ({
  isPresent: true,
  tree,
});

const at = (...keys: readonly string[]): LeafPath =>
  keys.map((k) => ({
    k,
  }));

const itemAt = (list: string, listed: YamlValue): LeafPath => [
  ...at(list),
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

// Why: a case names its declined leaves one by one; the walk takes them by the key of each leaf's path.
const runTarget = ({ answer, current, declined = [] }: TargetCase): readonly unknown[] => {
  const target = RootFileTarget.target({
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

const expectedOf = ({ left = [], reports = [], tree }: TargetCase): readonly unknown[] => [
  tree,
  writeReports(reports),
  left.map(Leaves.writeKey),
];

const cases: readonly TargetCase[] = [
  {
    answer: map(
      [
        'a',
        1,
      ],
      [
        'd',
        fallback('x'),
      ],
    ),
    condition: 'when the file is absent',
    current: {
      isPresent: false,
    },
    reports: [
      [
        DifferenceKind.Missing,
        at('a'),
      ],
      [
        DifferenceKind.Default,
        at('d'),
      ],
    ],
    tree: map(
      [
        'a',
        1,
      ],
      [
        'd',
        'x',
      ],
    ),
  },
  {
    answer: undefined,
    condition: 'when the file and its answer are absent',
    current: {
      isPresent: false,
    },
    tree: undefined,
  },
  {
    answer: map([
      'a',
      1,
    ]),
    condition: "when the owned leaf already holds the books' value",
    current: present(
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
    current: present(
      map([
        'a',
        5,
      ]),
    ),
    reports: [
      [
        DifferenceKind.Overwrite,
        at('a'),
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
    current: present(
      map([
        'a',
        1,
      ]),
    ),
    reports: [
      [
        DifferenceKind.Overwrite,
        at('a'),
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
        [
          'd',
          fallback(2),
        ],
      ),
    ]),
    condition: 'when a whole subtree is absent',
    current: present(map()),
    reports: [
      [
        DifferenceKind.Missing,
        at('t', 'a'),
      ],
      [
        DifferenceKind.Default,
        at('t', 'd'),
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
        [
          'd',
          2,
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
    current: present(map()),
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
    current: present(
      map([
        'extends',
        'x',
      ]),
    ),
    reports: [
      [
        DifferenceKind.Overwrite,
        itemAt('extends', './g.json'),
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
    current: present(
      map([
        't',
        'x',
      ]),
    ),
    reports: [
      [
        DifferenceKind.Overwrite,
        at('t', 'a'),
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
    answer: map(
      [
        'd',
        fallback(1),
      ],
      [
        'w',
        fallback(
          map([
            'a',
            1,
          ]),
        ),
      ],
    ),
    condition: 'when one default is present and one absent',
    current: present(
      map([
        'd',
        5,
      ]),
    ),
    reports: [
      [
        DifferenceKind.Default,
        at('w'),
      ],
    ],
    tree: map(
      [
        'd',
        5,
      ],
      [
        'w',
        map([
          'a',
          1,
        ]),
      ],
    ),
  },
  {
    answer: fallback('text\n'),
    condition: 'when a whole default text is present',
    current: present('mine\n'),
    tree: 'mine\n',
  },
  {
    answer: 'book\n',
    condition: "when a book bump changes a whole text's value",
    current: present('old\n'),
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
        leaf: at('a'),
        value: 1,
      },
      {
        leaf: at('b'),
        value: 1,
      },
      {
        leaf: at('c'),
        value: 1,
      },
    ],
    condition: 'when declined leaves hold, change and lack their declined value',
    current: present(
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
      at('b'),
    ],
    reports: [
      [
        DifferenceKind.Declined,
        at('a'),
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
        leaf: itemAt('l', 'x'),
        value: 'x',
      },
    ],
    condition: 'when only declined rules name the file and a declined item is listed twice',
    current: present(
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
        itemAt('l', 'x'),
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
        leaf: itemAt('l', 'a'),
        value: 'a',
      },
      {
        leaf: at('z'),
        value: 1,
      },
    ],
    condition: 'when the books decline one item of a list and keep another',
    current: present(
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
        itemAt('l', 'a'),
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
    current: present(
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
        itemAt('l', 'a'),
      ],
      [
        DifferenceKind.Missing,
        itemAt('l', 'b'),
      ],
      [
        DifferenceKind.Order,
        itemAt('l', 'c'),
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
    current: present(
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
        itemAt('l', 'a'),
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
        fallback('d'),
      ],
    ]),
    condition: 'when a default item is absent',
    current: present(
      map([
        'l',
        [
          'a',
        ],
      ]),
    ),
    reports: [
      [
        DifferenceKind.Default,
        itemAt('l', 'd'),
      ],
    ],
    tree: map([
      'l',
      [
        'a',
        'd',
      ],
    ]),
  },
  {
    answer: map([
      'l',
      [
        fallback('d'),
      ],
    ]),
    condition: 'when a default item is present',
    current: present(
      map([
        'l',
        [
          'd',
        ],
      ]),
    ),
    tree: map([
      'l',
      [
        'd',
      ],
    ]),
  },
  {
    answer: map([
      'f',
      [
        keyed(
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
    condition: "when a keyed item holds a project field and the project's severity",
    current: present(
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
          ...at('f'),
          {
            f: 'name',
            v: 'm',
          },
        ],
      ],
      [
        DifferenceKind.Overwrite,
        [
          ...at('f'),
          {
            f: 'name',
            v: 'm',
          },
          ...at('severity'),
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
        keyed(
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
    condition: 'when a keyed item is missing',
    current: present(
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
          ...at('f'),
          {
            f: 'name',
            v: 'm',
          },
          ...at('severity'),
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
        leaf: at('a', 'b'),
        value: 1,
      },
    ],
    condition: 'when a declined leaf lies under a subtree the books replace',
    current: present(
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
        at('a'),
      ],
    ],
    tree: map([
      'a',
      'x',
    ]),
  },
];

describe('RootFileTarget.target', () => {
  it.each(
    cases.map((each) => [
      each.condition,
      each,
    ]),
  )('should give what a write makes of the file %s', (_condition, each) => {
    // Act
    const target = runTarget(each);

    // Assert
    expect(target).toStrictEqual(expectedOf(each));
  });
});
