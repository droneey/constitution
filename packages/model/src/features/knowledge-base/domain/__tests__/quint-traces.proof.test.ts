import { describe, expect, it } from 'bun:test';

import type { AnswerPair } from '../../../../../tests/proofs/itf.fixtures';
import { drawSeed, findMismatches, sortKeys } from '../../../../../tests/proofs/itf.fixtures';
import { findValuesInForce, Value } from '../parameter/value-objects';
import { checkIsBound } from '../scope/services';
import { checkIsInScope, checkIsPlaceSeen, getConditions } from '../scope/value-objects';
import { Shelf } from '../shelf/value-objects';
import { bookIdOf } from '../shelf/value-objects/__tests__/shelf.fixtures';
import { sortValues } from './quint-model.fixtures';
import type { Drawn } from './quint-traces.fixtures';
import { drawStates } from './quint-traces.fixtures';

const seed = drawSeed();
const states = drawStates(seed);

const answerPairs: ReadonlyMap<string, (state: Drawn) => AnswerPair> = new Map<
  string,
  (state: Drawn) => AnswerPair
>([
  [
    'Shelf.closeChapters',
    (state) => [
      sortKeys(state.answer.closed),
      sortKeys(Shelf.closeChapters(state.shelf, state.start)),
    ],
  ],
  [
    'Shelf.listRequiredBooks',
    (state) => [
      sortKeys(state.answer.requiredBooks),
      sortKeys(Shelf.listRequiredBooks(state.shelf, bookIdOf('acme'))),
    ],
  ],
  [
    'getConditions',
    (state) => [
      sortKeys(state.answer.conditions),
      sortKeys(getConditions(state.shelf, state.reader)),
    ],
  ],
  [
    'checkIsPlaceSeen',
    (state) => [
      state.answer.isPlaceSeen,
      checkIsPlaceSeen(state.shelf, state.reader, state.named),
    ],
  ],
  [
    'checkIsInScope',
    (state) => [
      state.answer.isInScope,
      checkIsInScope(state.shelf, state.reader, state.named),
    ],
  ],
  [
    'checkIsBound',
    (state) => [
      state.answer.isBound,
      checkIsBound(state.shelf, state.declaration, {
        id: 'r1',
        placed: state.reader,
      }),
    ],
  ],
  [
    'findValuesInForce',
    (state) => [
      sortValues(state.answer.inForce),
      sortValues(
        findValuesInForce(state.shelf, {
          concepts: state.concepts,
          conditions: state.conditions,
          declared: state.declared,
          parameter: state.parameter,
          path: state.path,
          setters: state.setters,
        }),
      ),
    ],
  ],
  [
    'combine',
    (state) => [
      sortValues(state.answer.combined),
      sortValues(
        [
          Value.combine(state.given, state.ordered),
        ].flatMap((found) =>
          found === undefined
            ? []
            : [
                found,
              ],
        ),
      ),
    ],
  ],
]);

describe('the TypeScript model against the Quint spec', () => {
  it.each(
    [
      ...answerPairs,
    ].map(([name, pairOf]) => ({
      name,
      pairOf,
    })),
  )(
    `should answer as the spec on every drawn state when $name is asked (seed ${seed})`,
    ({ pairOf }) => {
      // Act
      const mismatches = findMismatches(states, pairOf);

      // Assert
      expect(mismatches).toStrictEqual([]);
    },
  );
});
