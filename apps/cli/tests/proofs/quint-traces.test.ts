import { describe, expect, it } from 'bun:test';

import type { AnswerPair } from './itf.fixtures';
import { drawSeed, findMismatches } from './itf.fixtures';
import type { Drawn } from './quint-traces.fixtures';
import { drawRoots, seeDifferences, seeSpecWrite, seeWrite } from './quint-traces.fixtures';

const seed = drawSeed();
const roots = drawRoots(seed);

describe('the root files the domain writes against the Quint spec', () => {
  it.each<{
    readonly buildPair: (drawn: Drawn) => AnswerPair;
    readonly event: string;
    readonly name: string;
  }>([
    {
      buildPair: (drawn) => [
        seeSpecWrite(drawn),
        seeWrite(drawn),
      ],
      event: 'Write',
      name: 'the file it writes and the leaves it reports',
    },
    {
      buildPair: (drawn) => [
        drawn.differences,
        seeDifferences(drawn),
      ],
      event: 'Check',
      name: 'the differences it finds',
    },
  ])(
    `should give $name as the spec on every drawn $event (seed ${seed})`,
    ({ buildPair, event }) => {
      // Arrange
      const drawn = roots.filter((root) => root.event === event);

      // Act
      const mismatches = findMismatches(drawn, buildPair);

      // Assert
      expect(mismatches).toStrictEqual([]);
    },
  );
});
