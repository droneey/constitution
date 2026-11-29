import type { ReadBook } from '../../book/value-objects';
import { BookValues } from '../../contents/value-objects';
import type { DeclarationRecord } from '../../declaration/value-objects';
import { joinRequiredBooks } from '../../library/value-objects';
import { UnitMarking } from '../../marker/services';
import { findBookValueInForce, findUnitValueInForce } from '../../parameter/services';
import type { ValuesInForce } from '../../parameter/value-objects';
import { Placed, RecordId } from '../../record/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import { getConditions } from '../../scope/value-objects';
import { compareCodePoints } from '../../shared/utils';
import type { BookId } from '../../shelf/value-objects';
import { BookWords, RuleTerms } from '../../vocabulary/value-objects';
import type { InlineSpan, StatementSpan } from '../value-objects';
import { listStatementSpans, PartKind } from '../value-objects';

/** A part of a statement a code span holds too: its text, or a parameter it reads with the values in force. */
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

/** A part of a statement: an inline part, a code span of them, or a bold term with the concepts it names, `[]` none. */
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

/** A rule's statement as a value: its demand, and its exemptions after `Exempt:`, none where it states none. */
type Statement =
  | {
      readonly demand: readonly StatementPart[];
      readonly exempt: readonly StatementPart[] | undefined;
      readonly status: StatementStatus.Read;
    }
  | {
      readonly status: StatementStatus.Unknown;
    };

/** A statement asked of: the rule by `<book>/<id>`, and the unit's declaration and the file it is read for, or none. */
interface StatementReading {
  readonly rule: string;
  readonly unit:
    | {
        readonly path: string | undefined;
        readonly record: DeclarationRecord;
      }
    | undefined;
}

type FindValue = (parameter: string) => ValuesInForce;

interface RuleReading {
  readonly book: BookId;
  readonly library: readonly ReadBook[];
  readonly read: ReadBook;
  readonly rule: RuleRecord;
  readonly values: BookValues;
}

const createFindValue = (reading: RuleReading, unit: StatementReading['unit']): FindValue => {
  const { book, read } = reading;
  const placed = Placed.create(book, reading.rule);

  if (unit === undefined) {
    const conditions = [
      ...getConditions(reading.values.shelf, placed),
    ];

    return (parameter) =>
      findBookValueInForce(read, {
        conditions,
        declared: conditions,
        parameter,
        path: undefined,
      });
  }

  const marking = UnitMarking.read(unit.record, reading.library);
  const conditions = getConditions(marking.contents.shelf, placed);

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

const unknown: Statement = {
  status: StatementStatus.Unknown,
};

/**
 * Reads a rule's statement as a value: each part in order, each bold term resolved in the rule's scope, each parameter
 * with its values in force, read for no file under the rule's conditions, or in the unit for its file or none. It
 * answers `unknown` where no book of the library holds the rule.
 */
const readStatement = (library: readonly ReadBook[], reading: StatementReading): Statement => {
  const qualified = RecordId.readQualified(reading.rule);

  if (qualified === undefined) {
    return unknown;
  }

  const own = library.find((each) => each.book?.id === qualified.book);

  if (own === undefined) {
    return unknown;
  }

  const { read } = joinRequiredBooks(own, library);
  const rule = read.rules.find(({ id }) => id === qualified.local);

  if (rule === undefined) {
    return unknown;
  }

  const values = BookValues.create(read);
  const filling: Filling = {
    book: qualified.book,
    findValue: createFindValue(
      {
        book: qualified.book,
        library,
        read,
        rule,
        values,
      },
      reading.unit,
    ),
    terms: RuleTerms.read(BookWords.create(read, values), rule).terms,
  };
  const spans = listStatementSpans(rule.statement);

  return {
    demand: spans.demand.map((span) => fillSpan(span, filling)),
    exempt: spans.exempt?.map((span) => fillSpan(span, filling)),
    status: StatementStatus.Read,
  };
};

export type { InlinePart, Statement, StatementPart };
export { readStatement, StatementStatus };
