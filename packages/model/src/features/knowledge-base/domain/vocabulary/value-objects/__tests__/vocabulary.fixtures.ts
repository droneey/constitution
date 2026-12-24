import type { ConceptRecord } from '../../../concept/value-objects';
import type { YamlMap } from '../../../document/value-objects';
import { YamlValue } from '../../../document/value-objects';
import {
  readYaml,
  readYamlMap,
} from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Place } from '../../../record/value-objects';
import { Placed } from '../../../record/value-objects';
import type { RuleRecord } from '../../../rule/value-objects';
import { requireDefined } from '../../../shared/utils';
import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId, shelf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { buildConcept } from '../../services';
import type { BookWords } from '../book-words.value-object';
import type { RuleTerms } from '../rule-terms.value-object';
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

const readConceptFields = (fields: YamlMap): ConceptRecord =>
  buildConcept({
    fields,
    id: String(fields.get('id')),
    place: findPlace({
      chapter: YamlValue.readAsText(fields.get('chapter')) ?? 'core',
      slice: undefined,
    }),
    where: 'vocabulary.yaml',
  }).record;

// Why: a concept is written as a vocabulary writes it, `chapter` naming where it lies,
// core where it names none.
const readConcept = (text: string): ConceptRecord => readConceptFields(readYamlMap(text));

const readBookWords = (text: string): BookWords =>
  buildBookWords(
    YamlValue.listItems(readYaml(text)).map((concept) =>
      readConceptFields(
        requireDefined(YamlValue.readAsMap(concept), 'a concept is written as a map'),
      ),
    ),
  );

const buildRuleTerms = (terms: Partial<RuleTerms> = {}): RuleTerms => ({
  admitted: [],
  ambiguous: [],
  exempts: new Set(),
  nothing: [],
  outside: [],
  terms: [],
  unmarked: [],
  uses: new Set(),
  ...terms,
});

export { buildConceptRecord, buildRule, buildRuleTerms, readBookWords, readConcept };
