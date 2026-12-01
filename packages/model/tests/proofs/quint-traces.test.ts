import { describe, expect, it } from 'bun:test';

import {
  findValuesInForce,
  Value,
} from '../../src/features/knowledge-base/domain/parameter/value-objects';
import { checkIsRuleBound } from '../../src/features/knowledge-base/domain/scope/services';
import {
  checkIsInScope,
  checkIsPlaceSeen,
  getPlacedConditions,
} from '../../src/features/knowledge-base/domain/scope/value-objects';
import { Shelf } from '../../src/features/knowledge-base/domain/shelf/value-objects';
import { buildBookId } from '../../src/features/knowledge-base/domain/shelf/value-objects/__tests__/shelf.fixtures';
import type { AnswerPair } from './itf.fixtures';
import { drawSeed, findMismatches, sortKeys } from './itf.fixtures';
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
      sortKeys(Shelf.listRequiredBooks(state.shelf, buildBookId('acme'))),
    ],
  ],
  [
    'getPlacedConditions',
    (state) => [
      sortKeys(state.answer.conditions),
      sortKeys(getPlacedConditions(state.shelf, state.reader)),
    ],
  ],
  [
    'checkIsPlaceSeen',
    (state) => [
      state.answer.isPlaceSeen,
      checkIsPlaceSeen(state.shelf, {
        reader: state.reader,
        named: state.named,
      }),
    ],
  ],
  [
    'checkIsInScope',
    (state) => [
      state.answer.isInScope,
      checkIsInScope(state.shelf, {
        reader: state.reader,
        named: state.named,
      }),
    ],
  ],
  [
    'checkIsRuleBound',
    (state) => [
      state.answer.isBound,
      checkIsRuleBound(state.shelf, state.declaration, {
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
    ].map(([name, buildPair]) => ({
      buildPair,
      name,
    })),
  )(
    `should answer as the spec on every drawn state when $name is asked (seed ${seed})`,
    ({ buildPair }) => {
      // Act
      const mismatches = findMismatches(states, buildPair);

      // Assert
      expect(mismatches).toStrictEqual([]);
    },
  );
});
