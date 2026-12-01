import type { ConceptRecord } from '../../../concept/value-objects';
import type { Place } from '../../../record/value-objects';
import { Placed } from '../../../record/value-objects';
import type { RuleRecord } from '../../../rule/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId, shelf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { BookWords } from '../book-words.value-object';
import { WordIndex } from '../word-index.value-object';

interface PlaceOf {
  readonly chapter: string;
  readonly slice: string | undefined;
}

const findPlace = (where: PlaceOf): Place => ({
  chapter: ChapterId.create(where.chapter),
  slice: where.slice,
});

interface ConceptOf {
  readonly admitted?: readonly string[];
  readonly chapter?: string;
  readonly definition?: string;
  readonly id: string;
  readonly kindOf?: string;
  readonly preferred?: string;
  readonly slice?: string;
  readonly with?: readonly string[];
}

const buildConceptRecord = (of: ConceptOf): ConceptRecord => ({
  admitted: of.admitted ?? [],
  definition: of.definition,
  id: of.id,
  kindOf: of.kindOf,
  partOf: [],
  place: findPlace({
    chapter: of.chapter ?? 'core',
    slice: of.slice,
  }),
  preferred: of.preferred,
  with: of.with ?? [],
});

interface RuleOf {
  readonly about?: RuleRecord['about'];
  readonly chapter?: string;
  readonly factType?: string | undefined;
  readonly id: string;
  readonly slice?: string | undefined;
  readonly statement: string;
  readonly tightens?: string;
  readonly why?: string;
  readonly with?: readonly string[];
}

const buildRule = (of: RuleOf): RuleRecord => ({
  about: of.about ?? {
    concept: undefined,
    role: undefined,
  },
  examples: '',
  factType: of.factType,
  id: of.id,
  level: undefined,
  place: findPlace({
    chapter: of.chapter ?? 'typescript',
    slice: 'slice' in of ? of.slice : '_code',
  }),
  statement: of.statement,
  tightens: of.tightens,
  why: of.why ?? '',
  with: of.with ?? [],
});

const STD = 'std';

const buildBookWords = (concepts: readonly ConceptRecord[]): BookWords => {
  const book = buildBookId(STD);

  return {
    book,
    concepts: new Map(
      concepts.map((concept) => [
        concept.id,
        concept,
      ]),
    ),
    graph: {
      genera: new Map(
        concepts.map((concept) => [
          concept.id,
          new Set(
            [
              concept.kindOf ?? '',
            ].filter((genus) => genus !== ''),
          ),
        ]),
      ),
      wholes: new Map(),
    },
    index: WordIndex.create(concepts),
    placed: new Map(
      concepts.map((concept) => [
        concept.id,
        Placed.create(book, concept),
      ]),
    ),
    shelf,
  };
};

export { buildBookWords, buildConceptRecord, buildRule };
