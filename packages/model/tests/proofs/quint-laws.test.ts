import { describe, expect, it } from 'bun:test';

import { ConceptGraph } from '../../src/features/knowledge-base/domain/concept/value-objects';
import {
  listIdleOverrideFindings,
  listOffChapterFindings,
  listUnmetFindings,
} from '../../src/features/knowledge-base/domain/declaration/services';
import type { Finding } from '../../src/features/knowledge-base/domain/finding/value-objects';
import {
  listClashFindings,
  listUnsetFindings,
  listWithoutEffectFindings,
} from '../../src/features/knowledge-base/domain/parameter/services';
import {
  listTighteningFindings,
  listTightensScopeFindings,
} from '../../src/features/knowledge-base/domain/rule/services';
import {
  listMisplacedFindings,
  listScopeFindings,
  listWithImpliedFindings,
} from '../../src/features/knowledge-base/domain/scope/services';
import { listRequiresFindings } from '../../src/features/knowledge-base/domain/shelf/services';
import { drawSeed, findMismatches } from './itf.fixtures';
import type { LawsDrawn } from './quint-laws.fixtures';
import { drawLawStates, sortFindings } from './quint-laws.fixtures';

const seed = drawSeed();
const states = drawLawStates(seed);

const PARAMETERS = [
  'pa',
  'pb',
] as const;

const findAll = (state: LawsDrawn): readonly Finding[] => {
  const { contents, declaration, readers } = state;
  const reading = {
    declaration,
    name: 'app',
    readers,
  };

  return [
    ...listRequiresFindings(contents.shelf),
    ...listUnmetFindings(contents.shelf, 'app', declaration),
    ...ConceptGraph.listCycleFindings(contents.concepts),
    ...listScopeFindings(contents),
    ...listMisplacedFindings(contents),
    ...listWithImpliedFindings(contents),
    ...listTighteningFindings(contents),
    ...listTightensScopeFindings(contents),
    ...PARAMETERS.flatMap((parameter) => [
      ...listWithoutEffectFindings(contents, parameter),
      ...listClashFindings(contents, parameter, reading),
    ]),
    ...listUnsetFindings(contents, reading),
    ...listIdleOverrideFindings(contents, 'app', declaration),
    ...listOffChapterFindings(contents, 'app', declaration),
  ];
};

describe('the TypeScript laws against the Quint spec', () => {
  it(`should give the spec's findings on every drawn state (seed ${seed})`, () => {
    // Act
    const mismatches = findMismatches(states, (state) => [
      state.findings,
      sortFindings(findAll(state)),
    ]);

    // Assert
    expect(mismatches).toStrictEqual([]);
  });
});
