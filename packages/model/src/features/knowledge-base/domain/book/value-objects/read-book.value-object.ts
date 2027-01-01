import type { BookChapter, ChapterRecord } from '../../chapter/value-objects';
import type { ConceptRecord } from '../../concept/value-objects';
import { MarkerForm, readMark, writeVariable } from '../../document/value-objects';
import type { FactTypeRecord } from '../../fact-type/value-objects';
import type { Finding } from '../../finding/value-objects';
import type { MarkerPattern, MarkerRecord } from '../../marker/value-objects';
import type { ParameterRecord } from '../../parameter/value-objects';
import type { BookPresets } from '../../preset/value-objects';
import type { Place } from '../../record/value-objects';
import { RecordId } from '../../record/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import type { BookId, ChapterId } from '../../shelf/value-objects';
import type { BookGrammar } from './book-files.value-object';
import type { BookRecord } from './book-record.value-object';

/**
 * What a book is read with: the records of the books it requires,
 * their chapters only those books hold, their rules under `<book>/<id>`,
 * and each of their chapters with the book that holds it.
 */
interface ReadContext {
  readonly books: readonly BookRecord[];
  readonly chapters: ReadonlySet<ChapterId>;
  readonly rules: readonly RuleRecord[];
  readonly settings: readonly BookChapter[];
}

/**
 * A book's records as its files give them,
 * with every finding the reading meets on a record's fields and on the book's files and folders;
 * read with the books it requires, their records too, as context.
 */
interface ReadBook {
  readonly book: BookRecord | undefined;
  readonly chapters: readonly ChapterRecord[];
  readonly concepts: readonly ConceptRecord[];
  readonly context: ReadContext;
  readonly factTypes: readonly FactTypeRecord[];
  readonly findings: readonly Finding[];
  /** Each grammar the book brings, by its name, and each of a book it is read with, by its id. */
  readonly grammars: ReadonlyMap<string, BookGrammar>;
  readonly markers: readonly MarkerRecord[];
  readonly parameters: readonly ParameterRecord[];
  /** Every place of the book that holds a file: a chapter level or a slice of a chapter. */
  readonly places: readonly Place[];
  readonly presets: BookPresets;
  readonly rules: readonly RuleRecord[];
}

const qualifyText = (book: BookId | undefined, text: string): string =>
  text.replaceAll(readMark, (_mark, namespace: string, id: string) =>
    writeVariable(`${namespace}.${RecordId.qualifyIn(id, book)}`),
  );

const qualifyPattern = (book: BookId | undefined, pattern: MarkerPattern): MarkerPattern => {
  switch (pattern.form) {
    case MarkerForm.Event:
      return {
        ...pattern,
        name: pattern.name === undefined ? undefined : qualifyText(book, pattern.name),
      };
    case MarkerForm.Glob:
      return {
        ...pattern,
        globs: pattern.globs.map((glob) => qualifyText(book, glob)),
      };
    case MarkerForm.Regex:
      return {
        ...pattern,
        regex: pattern.regex === undefined ? undefined : qualifyText(book, pattern.regex),
      };
    case MarkerForm.TreeSitter:
      return {
        ...pattern,
        grammars: pattern.grammars.map((grammar) => RecordId.qualifyIn(grammar, book)),
        query: pattern.query === undefined ? undefined : qualifyText(book, pattern.query),
      };
  }
};

const qualifyBook = (read: ReadBook): ReadBook => {
  const book = read.book?.id;

  const qualify = (id: string): string => RecordId.qualifyIn(id, book);

  const qualifyGiven = (id: string | undefined): string | undefined =>
    id === undefined ? undefined : qualify(id);

  return {
    ...read,
    concepts: read.concepts.map((concept) => ({
      ...concept,
      id: qualify(concept.id),
      kindOf: qualifyGiven(concept.kindOf),
      partOf: concept.partOf.map(qualify),
    })),
    factTypes: read.factTypes.map((factType) => ({
      ...factType,
      id: qualify(factType.id),
      roles: factType.roles.map((role) => ({
        ...role,
        concept: qualify(role.concept),
      })),
    })),
    grammars: new Map(
      read.grammars.entries().map(([name, grammar]) => [
        qualify(name),
        grammar,
      ]),
    ),
    markers: read.markers.map((marker) => ({
      ...marker,
      concept: qualifyGiven(marker.concept),
      host: qualifyGiven(marker.host),
      id: qualify(marker.id),
      pattern: marker.pattern === undefined ? undefined : qualifyPattern(book, marker.pattern),
    })),
    parameters: read.parameters.map((parameter) => ({
      ...parameter,
      id: qualify(parameter.id),
    })),
    rules: read.rules.map((rule) => ({
      ...rule,
      about: {
        ...rule.about,
        concept: qualifyGiven(rule.about.concept),
      },
      factType: qualifyGiven(rule.factType),
      id: qualify(rule.id),
      statement: qualifyText(book, rule.statement),
      tightens: qualifyGiven(rule.tightens),
    })),
  };
};

const createContextCheck = (read: ReadBook): ((finding: Finding) => boolean) => {
  const ids = new Set<string>([
    ...read.context.chapters,
    ...read.context.rules.map((rule) => rule.id),
    ...[
      ...read.concepts,
      ...read.factTypes,
      ...read.markers,
      ...read.parameters,
    ]
      .map((record) => record.id)
      .filter(RecordId.checkIsQualified),
  ]);

  return (finding) => ids.has(finding.subject);
};

const ReadBook = {
  createContextCheck,
  listOwnMarkers: ({ markers }: ReadBook): readonly MarkerRecord[] =>
    markers.filter(({ id }) => !RecordId.checkIsQualified(id)),
  qualify: qualifyBook,
};

export type { ReadContext };
export { ReadBook };
