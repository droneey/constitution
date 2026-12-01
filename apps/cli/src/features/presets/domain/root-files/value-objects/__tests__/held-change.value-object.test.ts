import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Removal } from '../../../protocol/value-objects';
import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { HeldChange, HeldKind } from '../held-change.value-object';
import type { OverwrittenLeaf } from '../root-file-write.value-object';

const temporaryFolder = buildPath('.droneey/constitution/presets.gen/.tmp');

const rootFile = buildPath('a.json');

const stray = buildPath('.droneey/constitution/presets.gen/stray.json');

const leftover = buildPath('.droneey/constitution/presets.gen/.tmp/1');

const buildMap = (count: number): YamlValue =>
  new Map([
    [
      'x',
      count,
    ],
  ]);

const overwrittenA: OverwrittenLeaf = {
  leaf: [
    {
      k: 'a',
    },
  ],
  after: buildMap(2),
  before: buildMap(1),
  path: rootFile,
};

const overwrittenB: OverwrittenLeaf = {
  leaf: [
    {
      k: 'b',
    },
  ],
  after: 2,
  before: 1,
  path: rootFile,
};

const overwrittenC: OverwrittenLeaf = {
  ...overwrittenB,
  path: buildPath('c.json'),
};

const removals: readonly Removal[] = [
  {
    now: 'x',
    path: leftover,
    temporaryFolder,
  },
  {
    now: '{}\n',
    path: stray,
    temporaryFolder,
  },
];

const changes = {
  overwritten: [
    overwrittenA,
    overwrittenB,
    overwrittenC,
  ],
  removals,
};

const heldA = {
  kind: HeldKind.Overwrite,
  leaves: [
    overwrittenA,
    overwrittenB,
  ],
  path: rootFile,
} satisfies HeldChange;

const heldStray = {
  kind: HeldKind.Remove,
  now: '{}\n',
  path: stray,
} satisfies HeldChange;

describe('HeldChange.listCandidates', () => {
  it('should name each file with an overwritten leaf once, and each file of a synced folder but the leftovers in .tmp/, when a write would change them', () => {
    // Act
    const candidates = HeldChange.listCandidates(changes);

    // Assert
    expect(candidates).toStrictEqual([
      rootFile,
      buildPath('c.json'),
      stray,
    ]);
  });
});

describe('HeldChange.list', () => {
  it('should hold, file by file, only the changes to files git cannot restore when nothing is confirmed', () => {
    // Act
    const held = HeldChange.list({
      ...changes,
      confirmed: [],
      unrestorable: new Set([
        rootFile,
        stray,
        leftover,
      ]),
    });

    // Assert
    expect(held).toStrictEqual([
      heldA,
      heldStray,
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly confirmed: readonly HeldChange[];
    readonly held: readonly HeldChange[];
  }>([
    {
      condition: 'when every change is confirmed as it stands',
      confirmed: [
        heldA,
        heldStray,
      ],
      held: [],
    },
    {
      condition: "when a confirmed leaf's value changed since",
      confirmed: [
        {
          ...heldA,
          leaves: [
            {
              ...overwrittenA,
              before: buildMap(3),
            },
            overwrittenB,
          ],
        },
        heldStray,
      ],
      held: [
        heldA,
      ],
    },
    {
      condition: "when a confirmed leaf's new value changed since",
      confirmed: [
        {
          ...heldA,
          leaves: [
            {
              ...overwrittenA,
              after: buildMap(3),
            },
            overwrittenB,
          ],
        },
        heldStray,
      ],
      held: [
        heldA,
      ],
    },
    {
      condition: 'when another leaf of a confirmed file is overwritten since',
      confirmed: [
        {
          ...heldA,
          leaves: [
            overwrittenA,
          ],
        },
        heldStray,
      ],
      held: [
        heldA,
      ],
    },
    {
      condition: 'when a confirmed file to remove changed since',
      confirmed: [
        heldA,
        {
          ...heldStray,
          now: '{"a": 1}\n',
        },
      ],
      held: [
        heldStray,
      ],
    },
  ])(
    'should hold again only what changed since it was confirmed $condition',
    ({ confirmed, held }) => {
      // Act
      const listed = HeldChange.list({
        ...changes,
        confirmed,
        unrestorable: new Set([
          rootFile,
          stray,
        ]),
      });

      // Assert
      expect(listed).toStrictEqual(held);
    },
  );
});
