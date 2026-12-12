import type { ReadBook } from '../../book/value-objects';
import { BookValues } from '../../contents/value-objects';
import type { DeclarationRecord } from '../../declaration/value-objects';
import { joinRequiredBooks } from '../../library/value-objects';
import { UnitMarking } from '../../marker/services';
import { findBookValueInForce, findUnitValueInForce } from '../../parameter/services';
import type { ValuesInForce } from '../../parameter/value-objects';
import { Placed, RecordId } from '../../record/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import { getPlacedConditions } from '../../scope/value-objects';
import { compareCodePoints } from '../../shared/utils';
import type { BookId } from '../../shelf/value-objects';
import { BookWords, RuleTerms } from '../../vocabulary/value-objects';
import type { InlineSpan, StatementSpan } from '../value-objects';
import { listStatementSpans, PartKind } from '../value-objects';

/**
 * A part of a statement a code span holds too:
 * its text, or a parameter it reads with the values in force.
 */
type InlinePart =
  | {
      readonly inForce: ValuesInForce;
      readonly kind: PartKind.Parameter;
      readonly parameter: string;
    }
  | {
      readonly kind: PartKind.Text;
      readonly text: string;
    };

/**
 * A part of a statement: an inline part, a code span of them,
 * or a bold term with the concepts it names, `[]` none.
 */
type StatementPart =
  | InlinePart
  | {
      readonly concepts: readonly string[];
      readonly kind: PartKind.Term;
      readonly written: string;
    }
  | {
      readonly kind: PartKind.Code;
      readonly parts: readonly InlinePart[];
    };

/** Whether the library holds the rule a statement is asked of. */
enum StatementStatus {
  Read = 'read',
  Unknown = 'unknown',
}

/**
 * A rule's statement as a value: its demand, and its exemptions after `Exempt:`,
 * none where it states none.
 */
type Statement =
  | {
      readonly demand: readonly StatementPart[];
      readonly exempt: readonly StatementPart[] | undefined;
      readonly status: StatementStatus.Read;
    }
  | {
      readonly status: StatementStatus.Unknown;
    };

interface StatementsReading {
  readonly rules: readonly string[];
  readonly unit:
    | {
        readonly path: string | undefined;
        readonly record: DeclarationRecord;
      }
    | undefined;
}

interface UnitReading {
  readonly marking: UnitMarking;
  readonly path: string | undefined;
}

type FindValue = (parameter: string) => ValuesInForce;

// Why: joining a book with those it requires, and reading its values and words,
// is done once for all its rules.
interface JoinedBook {
  readonly read: ReadBook;
  readonly values: BookValues;
  readonly words: BookWords;
}

interface RuleReading {
  readonly book: BookId;
  readonly joined: JoinedBook;
  readonly rule: RuleRecord;
}

const createFindValue = (reading: RuleReading, unit: UnitReading | undefined): FindValue => {
  const { book, joined } = reading;
  const placed = Placed.create(book, reading.rule);

  if (unit === undefined) {
    const conditions = [
      ...getPlacedConditions(joined.values.shelf, placed),
    ];

    return (parameter) =>
      findBookValueInForce(joined.read, {
        conditions,
        declared: conditions,
        parameter,
        path: undefined,
      });
  }

  const { marking } = unit;
  const conditions = getPlacedConditions(marking.contents.shelf, placed);

  return (parameter) =>
    findUnitValueInForce(marking.contents, marking.declaration, {
      conditions,
      join: marking.join,
      parameter: RecordId.qualifyIn(parameter, book),
      path: unit.path,
    });
};

const fillInline = (span: InlineSpan, findValue: FindValue): InlinePart =>
  span.kind === PartKind.Parameter
    ? {
        inForce: findValue(span.parameter),
        kind: PartKind.Parameter,
        parameter: span.parameter,
      }
    : span;

interface Filling {
  readonly book: BookId;
  readonly findValue: FindValue;
  readonly terms: RuleTerms['terms'];
}

const fillSpan = (span: StatementSpan, filling: Filling): StatementPart => {
  switch (span.kind) {
    case PartKind.Code:
      return {
        kind: PartKind.Code,
        parts: span.parts.map((part) => fillInline(part, filling.findValue)),
      };
    case PartKind.Term:
      return {
        concepts: filling.terms
          .filter(({ start }) => start === span.start)
          .flatMap(({ concepts }) => [
            ...concepts,
          ])
          .map((concept) => RecordId.qualifyIn(concept, filling.book))
          .sort(compareCodePoints),
        kind: PartKind.Term,
        written: span.written,
      };
    default:
      return fillInline(span, filling.findValue);
  }
};

const unknown = {
  status: StatementStatus.Unknown,
} satisfies Statement;

const joinBook = (library: readonly ReadBook[], book: BookId): JoinedBook | undefined => {
  const own = library.find((each) => each.book?.id === book);

  if (own === undefined) {
    return;
  }

  const { read } = joinRequiredBooks(own, library);
  const values = BookValues.create(read);

  return {
    read,
    values,
    words: BookWords.create(read, values),
  };
};

interface StatementsContext {
  readonly books: ReadonlyMap<BookId, JoinedBook | undefined>;
  readonly unit: UnitReading | undefined;
}

const readOne = (context: StatementsContext, id: string): Statement => {
  const qualified = RecordId.readQualified(id);

  if (qualified === undefined) {
    return unknown;
  }

  const joined = context.books.get(qualified.book);

  if (joined === undefined) {
    return unknown;
  }

  const rule = joined.read.rules.find(({ id: local }) => local === qualified.local);

  if (rule === undefined) {
    return unknown;
  }

  const filling: Filling = {
    book: qualified.book,
    findValue: createFindValue(
      {
        book: qualified.book,
        joined,
        rule,
      },
      context.unit,
    ),
    terms: RuleTerms.read(joined.words, rule).terms,
  };
  const spans = listStatementSpans(rule.statement);

  return {
    demand: spans.demand.map((span) => fillSpan(span, filling)),
    exempt: spans.exempt?.map((span) => fillSpan(span, filling)),
    status: StatementStatus.Read,
  };
};

const readStatements = (
  library: readonly ReadBook[],
  reading: StatementsReading,
): readonly Statement[] => {
  const asked = new Set(
    // Stryker disable next-line ArrayDeclaration: a book no rule is asked of is joined for nothing, and read by none
    reading.rules.flatMap((rule) => RecordId.readQualified(rule)?.book ?? []),
  );
  const context: StatementsContext = {
    books: new Map(
      asked.values().map((book) => [
        book,
        joinBook(library, book),
      ]),
    ),
    unit:
      reading.unit === undefined
        ? undefined
        : {
            marking: UnitMarking.read(reading.unit.record, library),
            path: reading.unit.path,
          },
  };

  return reading.rules.map((rule) => readOne(context, rule));
};

export type { InlinePart, Statement, StatementPart, StatementsReading };
export { readStatements, StatementStatus };
