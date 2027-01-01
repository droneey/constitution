import { describe, expect, it } from 'bun:test';

import { readAt } from '../../../shared/value-objects/__tests__/leaf-path.fixtures';
import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { readTree } from '../../../shared/value-objects/__tests__/tree.fixtures';
import { HeldChange, HeldKind } from '../held-change.value-object';
import type { OverwrittenLeaf } from '../root-file-write.value-object';

const temporaryFolder = buildPath('.droneey/constitution/presets.gen/.tmp');

const rootFile = buildPath('a.json');

const stray = buildPath('.droneey/constitution/presets.gen/stray.json');

const leftover = buildPath('.droneey/constitution/presets.gen/.tmp/1');

const overwrittenA: OverwrittenLeaf = {
  leaf: readAt('a'),
  after: readTree('{x: 2}'),
  before: readTree('{x: 1}'),
  path: rootFile,
};

const overwrittenB: OverwrittenLeaf = {
  leaf: readAt('b'),
  after: 2,
  before: 1,
  path: rootFile,
};

const changes = {
  overwritten: [
    overwrittenA,
    overwrittenB,
    {
      ...overwrittenB,
      path: buildPath('c.json'),
    },
  ],
  removals: [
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
  ],
};

const holdLeaves = (...leaves: readonly OverwrittenLeaf[]): HeldChange => ({
  kind: HeldKind.Overwrite,
  leaves,
  path: rootFile,
});

const holdStray = (now: string): HeldChange => ({
  kind: HeldKind.Remove,
  now,
  path: stray,
});

const heldRoot = holdLeaves(overwrittenA, overwrittenB);

const heldStray = holdStray('{}\n');

describe('HeldChange.listCandidates', () => {
  it('should name each file with an overwritten leaf once, and each file of a generated folder but the leftovers in .tmp/, when a write would change them', () => {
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
      heldRoot,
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
        heldRoot,
        heldStray,
      ],
      held: [],
    },
    {
      condition: "when a confirmed leaf's value changed since",
      confirmed: [
        holdLeaves(
          {
            ...overwrittenA,
            before: readTree('{x: 3}'),
          },
          overwrittenB,
        ),
        heldStray,
      ],
      held: [
        heldRoot,
      ],
    },
    {
      condition: "when a confirmed leaf's new value changed since",
      confirmed: [
        holdLeaves(
          {
            ...overwrittenA,
            after: readTree('{x: 3}'),
          },
          overwrittenB,
        ),
        heldStray,
      ],
      held: [
        heldRoot,
      ],
    },
    {
      condition: 'when another leaf of a confirmed file is overwritten since',
      confirmed: [
        holdLeaves(overwrittenA),
        heldStray,
      ],
      held: [
        heldRoot,
      ],
    },
    {
      condition: 'when a confirmed file to remove changed since',
      confirmed: [
        heldRoot,
        holdStray('{"a": 1}\n'),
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
