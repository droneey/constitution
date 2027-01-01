import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import { DifferenceKind } from '../../../drift/value-objects';
import type { Segment } from '../../../shared/value-objects';
import { LeafPath } from '../../../shared/value-objects';
import {
  readAt,
  stepToItem,
  stepToKeyed,
} from '../../../shared/value-objects/__tests__/leaf-path.fixtures';
import { readTree } from '../../../shared/value-objects/__tests__/tree.fixtures';
import { TreeStatus } from '..';
import type { DeclinedLeaf } from '../declined-leaves.value-object';
import { RootFileTarget } from '../root-file-target.value-object';

interface TargetCase {
  readonly answer?: string;
  readonly condition: string;
  readonly current: string;
  readonly declined?: readonly DeclinedLeaf[];
  readonly left?: readonly LeafPath[];
  readonly reports?: readonly string[];
  readonly tree: string;
}

type Steps = readonly (Segment | string)[];

const decline = (declined: YamlValue, ...steps: Steps): DeclinedLeaf => ({
  leaf: readAt(...steps),
  value: declined,
});

const report = (kind: DifferenceKind, ...steps: Steps): string =>
  `${kind} ${LeafPath.writeKey(readAt(...steps))}`;

const decideTarget = ({
  answer,
  current,
  declined = [],
}: Partial<TargetCase>): ReturnType<typeof RootFileTarget.decide> =>
  RootFileTarget.decide({
    answer: answer === undefined ? undefined : readTree(answer),
    current:
      current === undefined
        ? {
            status: TreeStatus.Absent,
          }
        : {
            status: TreeStatus.Present,
            tree: readTree(current),
          },
    declined: Map.groupBy(declined, ({ leaf }) => LeafPath.writeKey(leaf)),
  });

const cases: readonly TargetCase[] = [
  {
    answer: '{a: 1}',
    condition: "when the owned leaf already holds the books' value",
    current: '{a: 1, p: 2}',
    tree: '{a: 1, p: 2}',
  },
  {
    answer: '{a: 1}',
    condition: 'when the project holds another value',
    current: '{a: 5}',
    reports: [
      report(DifferenceKind.Overwrite, 'a'),
    ],
    tree: '{a: 1}',
  },
  {
    answer: '{t: {a: 1, e: {}}}',
    condition: 'when a whole subtree is absent',
    current: '{}',
    reports: [
      report(DifferenceKind.Missing, 't', 'a'),
    ],
    tree: '{t: {a: 1, e: {}}}',
  },
  {
    answer: '{e: {}, l: []}',
    condition: 'when the books set an empty map and list the file lacks',
    current: '{}',
    tree: '{}',
  },
  {
    answer: '{extends: [./g.json]}',
    condition: 'when the project holds a text where the books hold a list',
    current: '{extends: x}',
    reports: [
      report(DifferenceKind.Overwrite, 'extends', stepToItem('./g.json')),
    ],
    tree: '{extends: [./g.json]}',
  },
  {
    answer: '{t: {a: 1}}',
    condition: 'when the project holds a text where the books hold a map',
    current: '{t: x}',
    reports: [
      report(DifferenceKind.Overwrite, 't', 'a'),
    ],
    tree: '{t: {a: 1}}',
  },
  {
    answer: '"book\\n"',
    condition: "when a book bump changes a whole text's value",
    current: '"old\\n"',
    reports: [
      report(DifferenceKind.Overwrite),
    ],
    tree: '"book\\n"',
  },
  {
    answer: '{}',
    condition: 'when declined leaves hold, change and lack their declined value',
    current: '{a: 1, b: 7}',
    declined: [
      decline(1, 'a'),
      decline(1, 'b'),
      decline(1, 'c'),
    ],
    left: [
      readAt('b'),
    ],
    reports: [
      report(DifferenceKind.Declined, 'a'),
    ],
    tree: '{b: 7}',
  },
  {
    condition: 'when only declined rules name the file and a declined item is listed twice',
    current: '{l: [x, p, x]}',
    declined: [
      decline('x', 'l', stepToItem('x')),
    ],
    reports: [
      report(DifferenceKind.Declined, 'l', stepToItem('x')),
    ],
    tree: '{l: [p]}',
  },
  {
    answer: '{l: [b]}',
    condition: 'when the books decline one item of a list and keep another',
    current: '{l: [a, p, b]}',
    declined: [
      decline('a', 'l', stepToItem('a')),
      decline(1, 'z'),
    ],
    reports: [
      report(DifferenceKind.Declined, 'l', stepToItem('a')),
    ],
    tree: '{l: [p, b]}',
  },
  {
    answer: '{l: [a, b, c]}',
    condition: 'when owned items are missing, doubled and out of order',
    current: '{l: [p, c, a, c]}',
    reports: [
      report(DifferenceKind.Missing, 'l', stepToItem('b')),
      report(DifferenceKind.Order, 'l', stepToItem('a')),
      report(DifferenceKind.Order, 'l', stepToItem('c')),
    ],
    tree: '{l: [p, a, b, c]}',
  },
  {
    answer: '{l: [a, b]}',
    condition: 'when an owned item precedes the one present',
    current: '{l: [p, b]}',
    reports: [
      report(DifferenceKind.Missing, 'l', stepToItem('a')),
    ],
    tree: '{l: [p, a, b]}',
  },
  {
    answer: "{l: [a, '', b, '', c]}",
    condition: 'when the books repeat an item and the file holds each copy in order',
    current: "{l: [a, '', b, '', c]}",
    tree: "{l: [a, '', b, '', c]}",
  },
  {
    answer: "{l: [a, '', b, '', c]}",
    condition: 'when the books repeat an item and the file lacks its second copy',
    current: "{l: [a, '', b, c]}",
    reports: [
      report(DifferenceKind.Missing, 'l', stepToItem('')),
    ],
    tree: "{l: [a, '', b, '', c]}",
  },
  {
    answer: '{f: [!keyed-item {field: name, item: {name: m, severity: error}}]}',
    condition: "when a keyed item holds a project field and the project's severity",
    current: '{f: [{name: m, comment: ours, severity: warn}, {name: m}]}',
    reports: [
      report(DifferenceKind.Order, 'f', stepToKeyed('name', 'm')),
      report(DifferenceKind.Overwrite, 'f', stepToKeyed('name', 'm'), 'severity'),
    ],
    tree: '{f: [{name: m, comment: ours, severity: error}]}',
  },
  {
    answer: '{f: [!keyed-item {field: name, item: {name: m, severity: error}}]}',
    condition: 'when a keyed item is missing',
    current: '{f: [{name: p}]}',
    reports: [
      report(DifferenceKind.Missing, 'f', stepToKeyed('name', 'm'), 'severity'),
    ],
    tree: '{f: [{name: m, severity: error}, {name: p}]}',
  },
  {
    answer: '{a: x}',
    condition: 'when a declined leaf lies under a subtree the books replace',
    current: '{a: {b: 1}}',
    declined: [
      decline(1, 'a', 'b'),
    ],
    reports: [
      report(DifferenceKind.Overwrite, 'a'),
    ],
    tree: '{a: x}',
  },
  {
    answer: '{b: 1}',
    condition: 'when two rules turned off gave a leaf two values and the project a third, once',
    current: '{a: 3, b: 1}',
    declined: [
      decline(1, 'a'),
      decline(2, 'a'),
    ],
    left: [
      readAt('a'),
    ],
    tree: '{a: 3, b: 1}',
  },
  {
    answer: '{l: [a, b]}',
    condition: 'when a declined item heads the list and an owned item is missing before a kept one',
    current: '{l: [x, b]}',
    declined: [
      decline('x', 'l', stepToItem('x')),
    ],
    reports: [
      report(DifferenceKind.Declined, 'l', stepToItem('x')),
      report(DifferenceKind.Missing, 'l', stepToItem('a')),
    ],
    tree: '{l: [a, b]}',
  },
  {
    answer: '{l: [a, b, c]}',
    condition: 'when an owned item is missing between a kept one and a project item',
    current: '{l: [a, p, c]}',
    reports: [
      report(DifferenceKind.Missing, 'l', stepToItem('b')),
    ],
    tree: '{l: [a, b, p, c]}',
  },
  {
    answer: '{l: [b]}',
    condition:
      'when the declined values a list holds are scalars, an item of another list and an item of a nested list',
    current: '{l: [p, b]}',
    declined: [
      decline('p', 'z'),
      decline('p', 'l', 'x'),
      decline('p', 'm', stepToItem('p')),
      decline('p', 'l', stepToKeyed('n', 'q'), 's', stepToItem('p')),
    ],
    tree: '{l: [p, b]}',
  },
  {
    answer: '{l: [b]}',
    condition: 'when the books walk a list and the declined whole text is changed',
    current: '{l: [b]}',
    declined: [
      decline('old\n'),
    ],
    left: [
      [],
    ],
    tree: '{l: [b]}',
  },
  {
    answer: '{a: 1}',
    condition: 'when the books answer a declined leaf and a declined none is absent',
    current: '{a: 1}',
    declined: [
      decline(1, 'a'),
      decline(undefined, 'z'),
    ],
    tree: '{a: 1}',
  },
  {
    condition: 'when only a declined whole text names the file',
    current: '"old\\n"',
    declined: [
      decline('old\n'),
    ],
    reports: [
      report(DifferenceKind.Declined),
    ],
    tree: "''",
  },
  {
    answer: '[b]',
    condition: 'when the whole file is a list and the books decline one of its items',
    current: '[x, b]',
    declined: [
      decline('x', stepToItem('x')),
    ],
    reports: [
      report(DifferenceKind.Declined, stepToItem('x')),
    ],
    tree: '[b]',
  },
  {
    condition:
      'when the books decline items of a nested list, of an absent list and two items of one list',
    current: '{a: {l: [x, p]}, n: [x, p, y]}',
    declined: [
      decline('x', 'a', 'l', stepToItem('x')),
      decline('x', 'm', stepToItem('x')),
      decline('x', 'n', stepToItem('x')),
      decline('y', 'n', stepToItem('y')),
    ],
    reports: [
      report(DifferenceKind.Declined, 'a', 'l', stepToItem('x')),
      report(DifferenceKind.Declined, 'n', stepToItem('x')),
      report(DifferenceKind.Declined, 'n', stepToItem('y')),
    ],
    tree: '{a: {l: [p]}, n: [p]}',
  },
];

const contract = stepToKeyed('name', 'x');

const declinedContract = [
  decline('acyclic', 'c', contract, 'type'),
  decline('*', 'c', contract, 'ancestors', stepToItem('*')),
];

const keyedItemCases: readonly TargetCase[] = [
  {
    condition: 'when a declined keyed item holds what was written, beside an item of the project',
    current: "{c: [{name: p}, {name: x, type: acyclic, ancestors: ['*']}]}",
    declined: declinedContract,
    reports: [
      report(DifferenceKind.Declined, 'c', contract),
    ],
    tree: '{c: [{name: p}]}',
  },
  {
    condition:
      'when a declined keyed item that holds what was written is the only item of its list',
    current: "{c: [{name: x, type: acyclic, ancestors: ['*']}], r: 1}",
    declined: declinedContract,
    reports: [
      report(DifferenceKind.Declined, 'c', contract),
    ],
    tree: '{r: 1}',
  },
  {
    condition: 'when a declined keyed item is the only item of a file that is a list',
    current: '[{name: x, type: acyclic}]',
    declined: [
      decline('acyclic', contract, 'type'),
    ],
    reports: [
      report(DifferenceKind.Declined, contract),
    ],
    tree: '[]',
  },
  {
    answer: '{c: [!keyed-item {field: name, item: {name: a, type: t}}]}',
    condition: 'when the books put an item before a declined keyed item of the same list',
    current: "{c: [{name: x, type: acyclic, ancestors: ['*']}]}",
    declined: declinedContract,
    reports: [
      report(DifferenceKind.Declined, 'c', contract),
      report(DifferenceKind.Missing, 'c', stepToKeyed('name', 'a'), 'type'),
    ],
    tree: '{c: [{name: a, type: t}]}',
  },
  {
    answer: '{c: [!keyed-item {field: name, item: {name: x, type: acyclic}}]}',
    condition: 'when the books still answer the keyed item a declined leaf lies in',
    current: "{c: [{name: x, type: acyclic, ancestors: ['*']}]}",
    declined: declinedContract.slice(1),
    reports: [
      report(DifferenceKind.Declined, 'c', contract, 'ancestors', stepToItem('*')),
    ],
    tree: '{c: [{name: x, type: acyclic, ancestors: []}]}',
  },
  {
    condition: 'when a declined keyed item is absent',
    current: '{c: [{name: p}]}',
    declined: declinedContract,
    tree: '{c: [{name: p}]}',
  },
  {
    condition: 'when the list of a declined keyed item is absent',
    current: '{r: 1}',
    declined: declinedContract,
    tree: '{r: 1}',
  },
  {
    condition: 'when two declined entries wrote a key of a keyed item differently',
    current: "{c: [{name: x, type: acyclic, ancestors: ['*']}]}",
    declined: [
      ...declinedContract,
      decline('layers', 'c', contract, 'type'),
    ],
    reports: [
      report(DifferenceKind.Declined, 'c', contract),
    ],
    tree: '{}',
  },
];

describe('RootFileTarget.decide', () => {
  it.each([
    ...cases,
    ...keyedItemCases,
  ])(
    'should give what a write makes of the file $condition',
    ({ left = [], reports = [], tree, ...given }) => {
      // Act
      const target = decideTarget(given);

      // Assert
      expect<unknown>({
        isCreated: target.isCreated,
        left: target.left,
        reports: target.reports.map(({ kind, leaf }) => report(kind, ...leaf)).toSorted(),
        tree: target.tree,
      }).toStrictEqual({
        isCreated: false,
        left,
        reports,
        tree: readTree(tree),
      });
    },
  );

  it.each([
    {
      condition: 'when it holds a key of the project',
      current: "{c: [{name: x, type: acyclic, ancestors: ['*'], own: 1}]}",
    },
    {
      condition: 'when it holds an empty list of the project',
      current: "{c: [{name: x, type: acyclic, ancestors: ['*'], own: []}]}",
    },
    {
      condition: 'when the project took a written key out of it',
      current: "{c: [{name: x, ancestors: ['*']}]}",
    },
    {
      condition: 'when the project renamed a written key of it',
      current: "{c: [{name: x, kind: acyclic, ancestors: ['*']}]}",
    },
    {
      condition: 'when the project changed a written value of it',
      current: "{c: [{name: x, type: layers, ancestors: ['*']}]}",
    },
    {
      condition: 'when it lists a written item twice',
      current: "{c: [{name: x, type: acyclic, ancestors: ['*', '*']}]}",
    },
  ])('should leave a declined keyed item whole and name it $condition', ({ current }) => {
    // Act
    const { left, reports, tree } = decideTarget({
      current,
      declined: declinedContract,
    });

    // Assert
    expect({
      left,
      reports,
      tree,
    }).toStrictEqual({
      left: [
        readAt('c', contract),
      ],
      reports: [],
      tree: readTree(current),
    });
  });

  it('should create the file with no edit when it is absent and the books write it', () => {
    // Act
    const target = decideTarget({
      answer: '{a: 1}',
    });

    // Assert
    expect(target).toStrictEqual({
      edits: [],
      isCreated: true,
      left: [],
      reports: [
        {
          kind: DifferenceKind.Missing,
          leaf: readAt('a'),
        },
      ],
      tree: readTree('{a: 1}'),
    });
  });

  it('should create no file when it is absent and the books write nothing', () => {
    // Act
    const target = decideTarget({});

    // Assert
    expect(target).toStrictEqual({
      edits: [],
      isCreated: false,
      left: [],
      reports: [],
      tree: undefined,
    });
  });
});
