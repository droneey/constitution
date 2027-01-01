import type { ReadBook } from '../../book/value-objects';
import { ConceptGraph } from '../../concept/value-objects';
import type { BookValues, Reference } from '../../contents/value-objects';
import { BookLiterals, RecordKind } from '../../contents/value-objects';
import type { Finding } from '../../finding/value-objects';
import { listDistinctFindings } from '../../finding/value-objects';
import type { BookWords } from '../../vocabulary/value-objects';
import { RuleTerms } from '../../vocabulary/value-objects';
import { listBasesFindings } from './base-laws.service';
import {
  listEntryNameFindings,
  listFileFindings,
  listMisplacedFindings,
  listSliceFindings,
  listWithImpliedFindings,
} from './entry-home-laws.service';
import { listLeafClashFindings, listLiteralFindings, listReadFindings } from './entry-laws.service';
import { listPlaceFindings } from './place-laws.service';
import { PresetBook } from './preset-book.service';

interface PresetQuestion {
  readonly references: readonly Reference[];
  readonly values: BookValues;
  readonly words: BookWords;
}

const listNamedConcepts = (
  read: ReadBook,
  { references, words }: PresetQuestion,
): ReadonlyMap<string, ReadonlySet<string>> => {
  const named = new Map<string, Set<string>>();

  const add = ({ concept, rule }: { readonly concept: string; readonly rule: string }): void => {
    named.getOrInsertComputed(rule, () => new Set()).add(concept);
  };

  for (const reference of references) {
    if (reference.from.kind === RecordKind.Rule && reference.to.kind === RecordKind.Concept) {
      add({
        rule: reference.from.id,
        concept: reference.to.id,
      });
    }
  }

  for (const {
    about: { concept },
    id,
  } of read.rules) {
    // Stryker disable next-line ConditionalExpression: a rule about no concept would add undefined, which no kind equals and no join holds
    if (concept !== undefined) {
      add({
        rule: id,
        concept,
      });
    }
  }

  for (const rule of read.context.rules) {
    const terms = RuleTerms.read(words, rule);

    for (const concept of [
      ...terms.uses,
      ...terms.exempts,
    ]) {
      add({
        rule: rule.id,
        concept,
      });
    }
  }

  return named;
};

const listPresetFindings = (
  read: ReadBook,
  question: PresetQuestion,
): {
  readonly findings: readonly Finding[];
  readonly notes: readonly Finding[];
} => {
  const book = PresetBook.create(read, question.values);
  const { bases, entries } = read.presets;
  const named = listNamedConcepts(read, question);
  const baseFindings = listBasesFindings(book, {
    bases,
    entries,
    names: BookLiterals.listNameParameters({
      chapters: new Map(),
      markers: read.markers,
      parameters: new Map(),
      rules: read.rules,
    }),
  });

  return {
    findings: listDistinctFindings([
      ...listSliceFindings(book, read.presets),
      ...listMisplacedFindings(book, read.presets),
      ...listWithImpliedFindings(book, entries),
      ...listEntryNameFindings(book, read.presets),
      ...listFileFindings(read.presets),
      ...baseFindings.findings,
      ...listReadFindings(book, {
        checkNames: ({ concept, rule }) =>
          [
            ...ConceptGraph.listKinds(question.values.concepts, concept),
          ].some((kind) => named.get(rule)?.has(kind) ?? false),
        entries,
      }),
      ...listLeafClashFindings(book, entries),
      ...listLiteralFindings(book, {
        entries,
        named,
      }),
      ...listPlaceFindings(book, entries, undefined),
    ]),
    notes: listDistinctFindings(baseFindings.notes),
  };
};

export { listPresetFindings };
