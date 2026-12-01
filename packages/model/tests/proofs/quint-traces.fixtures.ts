import type { Declaration } from '../../src/features/knowledge-base/domain/declaration/value-objects';
import type {
  ConceptPlaces,
  Parameter,
  Setter,
  Value,
} from '../../src/features/knowledge-base/domain/parameter/value-objects';
import type { Placed } from '../../src/features/knowledge-base/domain/record/value-objects';
import type {
  ChapterId,
  Shelf,
} from '../../src/features/knowledge-base/domain/shelf/value-objects';
import { drawTraces, readBoolean, readFields, readMembers, readTexts } from './itf.fixtures';
import type { OrderedTighten } from './quint-model.fixtures';
import {
  readChapterIds,
  readConcepts,
  readDeclaration,
  readOrderedTighten,
  readParameter,
  readPlaced,
  readSetter,
  readShelf,
  readValues,
} from './quint-model.fixtures';

interface Drawn {
  readonly answer: {
    readonly closed: ReadonlySet<string>;
    readonly combined: readonly Value[];
    readonly conditions: ReadonlySet<ChapterId>;
    readonly inForce: readonly Value[];
    readonly isBound: boolean;
    readonly isInScope: boolean;
    readonly isPlaceSeen: boolean;
    readonly requiredBooks: ReadonlySet<string>;
  };
  readonly concepts: ConceptPlaces;
  readonly conditions: ReadonlySet<ChapterId>;
  readonly declaration: Declaration;
  readonly declared: ReadonlySet<ChapterId>;
  readonly given: readonly Value[];
  readonly named: Placed;
  readonly ordered: OrderedTighten;
  readonly parameter: Parameter;
  readonly path: string | undefined;
  readonly reader: Placed;
  readonly setters: readonly Setter[];
  readonly shelf: Shelf;
  readonly start: ReadonlySet<ChapterId>;
}

const readDrawn = (raw: unknown): Drawn => {
  const state = readFields(raw, 'state');
  const query = readFields(state.query, 'query');
  const answer = readFields(state.answer, 'answer');

  return {
    answer: {
      closed: readTexts(answer.closed, 'closed'),
      combined: readValues(answer.combined, 'combined'),
      conditions: readChapterIds(answer.conditions, 'conditions'),
      inForce: readValues(answer.inForce, 'inForce'),
      isBound: readBoolean(answer.isBound, 'isBound'),
      isInScope: readBoolean(answer.isInScope, 'isInScope'),
      isPlaceSeen: readBoolean(answer.isPlaceSeen, 'isPlaceSeen'),
      requiredBooks: readTexts(answer.requiredBooks, 'requiredBooks'),
    },
    concepts: readConcepts(query.concepts),
    conditions: readChapterIds(query.conditions, 'conditions'),
    declaration: readDeclaration(query.declaration),
    declared: readChapterIds(query.declared, 'declared'),
    given: readValues(query.given, 'given'),
    shelf: readShelf(state.shelf),
    named: readPlaced(query.named, 'named'),
    ordered: readOrderedTighten(query.tighten, 'tighten'),
    parameter: readParameter(query.parameter, 'parameter'),
    path: [
      ...readTexts(query.path, 'path'),
    ][0],
    reader: readPlaced(query.reader, 'reader'),
    setters: readMembers(query.setters, 'setters').map(readSetter),
    start: readChapterIds(query.start, 'start'),
  };
};

const drawStates = (seed: string): readonly Drawn[] =>
  drawTraces('quint/mbt.qnt', seed).map(readDrawn);

export type { Drawn };
export { drawStates };
