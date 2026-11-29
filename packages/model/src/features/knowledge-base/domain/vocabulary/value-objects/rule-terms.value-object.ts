import type { ConceptRecord } from '../../concept/value-objects';
import { Placed } from '../../record/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import { createSight } from '../../scope/value-objects';
import { compareCodePoints } from '../../shared/utils';
import {
  blankMarks,
  blankSpans,
  listBoldTerms,
  removeCode,
  removeParameterReads,
  splitExempt,
} from '../../statement/value-objects';
import { BookWords } from './book-words.value-object';
import { normalizeWord } from './word.value-object';
import type { SeesConcept } from './word-index.value-object';
import { WordIndex, WordKind } from './word-index.value-object';

/** A bold term of a statement: where it lies in the statement, and the concepts it names in the rule's scope. */
interface TermHit {
  readonly concepts: ReadonlySet<string>;
  readonly end: number;
  readonly start: number;
}

interface RuleTerms {
  readonly admitted: readonly {
    readonly concept: string;
    readonly word: string;
  }[];
  readonly ambiguous: readonly string[];
  readonly exempts: ReadonlySet<string>;
  readonly nothing: readonly string[];
  readonly outside: readonly string[];
  readonly terms: readonly TermHit[];
  readonly unmarked: readonly string[];
  readonly uses: ReadonlySet<string>;
}

const seesAll: SeesConcept = () => true;

interface StatementPart {
  readonly offset: number;
  readonly text: string;
}

const readPart = (
  part: StatementPart,
  sees: SeesConcept,
  words: BookWords,
): {
  readonly admitted: RuleTerms['admitted'];
  readonly ambiguous: readonly string[];
  readonly concepts: ReadonlySet<string>;
  readonly terms: readonly TermHit[];
} => {
  const plain = blankMarks(part.text);
  const read = listBoldTerms(plain).map((term) => ({
    hit: WordIndex.resolveBoldTerm(words.index, term.words, sees),
    term,
  }));
  const terms = read.map(
    ({ hit, term }): TermHit => ({
      concepts: hit?.concepts ?? new Set(),
      end: part.offset + term.end,
      start: part.offset + term.start,
    }),
  );
  const found = read.flatMap(({ hit, term }) =>
    hit === undefined
      ? []
      : [
          {
            ...hit,
            written: normalizeWord(plain.slice(term.start, term.end).replaceAll('*', '')),
          },
        ],
  );

  return {
    // Why: a phrasal verb ("gives up") is the verb of an event's word, so it leaves no choice of word.
    admitted: found
      .filter(
        (hit) =>
          hit.kind === WordKind.Admitted &&
          !(hit.word.includes(' ') && hit.written.split(' ')[0] !== hit.word.split(' ')[0]),
      )
      .flatMap((hit) =>
        [
          ...hit.concepts,
        ]
          .sort(compareCodePoints)
          .slice(0, 1)
          .map((concept) => ({
            concept,
            word: hit.word,
          })),
      ),
    ambiguous: found.filter((hit) => hit.concepts.size > 1).map((hit) => hit.word),
    concepts: new Set(
      terms.flatMap((hit) => [
        ...hit.concepts,
      ]),
    ),
    terms,
  };
};

const readRuleTerms = (words: BookWords, rule: RuleRecord): RuleTerms => {
  const sees = BookWords.createSeesConcept(
    words,
    createSight(words.shelf, Placed.create(words.book, rule)),
  );
  const unresolved = listBoldTerms(rule.statement).filter(
    (term) => WordIndex.resolveBoldTerm(words.index, term.words, sees) === undefined,
  );
  const elsewhere = unresolved.map((term) => ({
    term,
    hit: WordIndex.resolveBoldTerm(words.index, term.words, seesAll),
  }));
  const prose = removeParameterReads(removeCode(rule.statement));
  const parts = splitExempt(rule.statement);
  // Stryker disable next-line StringLiteral: a statement with no exempt reads no term from any text of no bold term
  const exemptText = parts.exempt ?? '';
  const demand = readPart(
    {
      offset: 0,
      text: parts.demand,
    },
    sees,
    words,
  );
  const exempt = readPart(
    {
      offset: rule.statement.length - exemptText.length,
      text: exemptText,
    },
    sees,
    words,
  );

  return {
    admitted: [
      ...demand.admitted,
      ...exempt.admitted,
    ],
    ambiguous: [
      ...demand.ambiguous,
      ...exempt.ambiguous,
    ],
    exempts: exempt.concepts,
    nothing: elsewhere
      .filter(({ hit }) => hit === undefined)
      .map(({ term }) => normalizeWord(term.words)),
    outside: elsewhere.flatMap(({ hit }) =>
      [
        ...(hit?.concepts ?? []),
      ].sort(compareCodePoints),
    ),
    terms: [
      ...demand.terms,
      ...exempt.terms,
    ],
    unmarked: [
      ...new Set(
        WordIndex.findWords(words.index, blankSpans(prose, listBoldTerms(prose)), sees)
          .map((found) => found.word)
          .filter((word) => word.includes(' ')),
      ),
    ].sort(compareCodePoints),
    uses: demand.concepts,
  };
};

interface DefinitionTerms {
  readonly names: ReadonlySet<string>;
  readonly nothing: readonly string[];
}

const readDefinitionTerms = (words: BookWords, concept: ConceptRecord): DefinitionTerms => {
  const sees = BookWords.createSeesConcept(
    words,
    createSight(words.shelf, Placed.create(words.book, concept)),
  );
  // Stryker disable next-line StringLiteral: a concept with no definition reads no term from any text of no bold term
  const terms = listBoldTerms(concept.definition ?? '')
    .slice(1)
    .map((term) => ({
      found: WordIndex.resolveWord(words.index, term.words, sees),
      words: term.words,
    }));

  return {
    names: new Set(
      terms.flatMap((term) =>
        [
          ...term.found,
        ].filter((target) => target !== concept.id),
      ),
    ),
    nothing: terms.filter((term) => term.found.size === 0).map((term) => normalizeWord(term.words)),
  };
};

const RuleTerms = {
  read: readRuleTerms,
};

const DefinitionTerms = {
  read: readDefinitionTerms,
};

export { DefinitionTerms, RuleTerms };
