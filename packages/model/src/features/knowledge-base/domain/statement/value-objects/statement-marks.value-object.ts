import { parameterMark } from '../../document/value-objects';
import { requireGroup } from '../../shared/utils';

const CODE_SPAN = /`([^`]*)`/g;

const BOLD_TERM = /\*\*([^*]+)\*\*/g;

const EXEMPT_MARK = /\bExempt:/;

interface BoldTerm {
  readonly end: number;
  readonly start: number;
  readonly words: string;
}

const removeCode = (text: string): string => text.replaceAll(CODE_SPAN, ' ');

const maskSpan = (span: string): string => ' '.repeat(span.length);

// Why: a term is found where its text lies, so code spans keep their length as blanks.
const maskCode = (text: string): string => text.replaceAll(CODE_SPAN, maskSpan);

interface Span {
  readonly end: number;
  readonly start: number;
}

const maskSpans = (text: string, spans: readonly Span[]): string =>
  spans.reduce(
    (current, span) =>
      current.slice(0, span.start) + ' '.repeat(span.end - span.start) + current.slice(span.end),
    text,
  );

const removeBold = (text: string): string => text.replaceAll(BOLD_TERM, '$1');

const listBoldTerms = (text: string): readonly BoldTerm[] => {
  const masked = text.replaceAll(CODE_SPAN, (span) => `\`${'x'.repeat(span.length - 2)}\``);

  return [
    ...masked.matchAll(BOLD_TERM),
  ].map((match) => ({
    end: match.index + match[0].length,
    start: match.index,
    words: text.slice(match.index + 2, match.index + match[0].length - 2),
  }));
};

const listCodeSpans = (text: string): ReadonlySet<string> =>
  new Set(
    text
      .matchAll(CODE_SPAN)
      .map((match) => match[0].slice(1, -1).trim())
      .filter((span) => span !== ''),
  );

const listParameterReads = (text: string): ReadonlySet<string> =>
  new Set(text.matchAll(parameterMark).map((match) => requireGroup(match, 'id')));

const listBareParameterReads = (text: string): ReadonlySet<string> =>
  listParameterReads(removeCode(text));

const splitExempt = (
  statement: string,
): {
  readonly demand: string;
  readonly exempt: string | undefined;
} => {
  // Why: the mark is found where its text lies, so one a code span holds splits nothing.
  const mark = EXEMPT_MARK.exec(maskCode(statement));

  return mark === null
    ? {
        demand: statement,
        exempt: undefined,
      }
    : {
        demand: statement.slice(0, mark.index),
        exempt: statement.slice(mark.index + mark[0].length).trimStart(),
      };
};

/** What a part of a statement is. */
enum PartKind {
  Code = 'code',
  Parameter = 'parameter',
  Term = 'term',
  Text = 'text',
}

type InlineSpan =
  | {
      readonly kind: PartKind.Parameter;
      readonly parameter: string;
    }
  | {
      readonly kind: PartKind.Text;
      readonly text: string;
    };

type TextSpan = Extract<
  InlineSpan,
  {
    readonly kind: PartKind.Text;
  }
>;

type StatementSpan =
  | TextSpan
  | {
      readonly kind: PartKind.Code;
      readonly parts: readonly InlineSpan[];
    }
  | {
      readonly kind: PartKind.Term;
      readonly start: number;
      readonly written: string;
    };

interface Cut {
  readonly end: number;
  readonly span: StatementSpan;
  readonly start: number;
}

// Why: `split` keeps a regex's one group, so the pieces alternate text and the id each read names.
const listInlineSpans = (text: string): readonly InlineSpan[] =>
  text.split(parameterMark).flatMap((piece, index): readonly InlineSpan[] => {
    if (index % 2 === 1) {
      return [
        {
          kind: PartKind.Parameter,
          parameter: piece,
        },
      ];
    }

    return piece === ''
      ? []
      : [
          {
            kind: PartKind.Text,
            text: piece,
          },
        ];
  });

const listCuts = (text: string, offset: number): readonly Cut[] => {
  const cuts = [
    ...text.matchAll(CODE_SPAN).map(
      (match): Cut => ({
        end: match.index + match[0].length,
        span: {
          kind: PartKind.Code,
          parts: listInlineSpans(match[0].slice(1, -1)),
        },
        start: match.index,
      }),
    ),
    ...listBoldTerms(text).map(
      (term): Cut => ({
        end: term.end,
        span: {
          kind: PartKind.Term,
          start: offset + term.start,
          written: term.words,
        },
        start: term.start,
      }),
    ),
  ];

  // Why: a bold term may hold a code span, which is then the term's text and no part of its own.
  return cuts
    .filter((cut) => !cuts.some((other) => other.start < cut.start && cut.start < other.end))
    .sort((a, b) => a.start - b.start);
};

const listTextSpans = (text: string): readonly TextSpan[] =>
  text === ''
    ? []
    : [
        {
          kind: PartKind.Text,
          text,
        },
      ];

// Why: a statement reads a parameter only inside a code span,
// so the text between its cuts is read as it is written.
const listPartSpans = (text: string, offset: number): readonly StatementSpan[] => {
  const cuts = listCuts(text, offset);

  return [
    ...cuts.flatMap((cut, index) => [
      ...listTextSpans(text.slice(cuts[index - 1]?.end ?? 0, cut.start)),
      cut.span,
    ]),
    ...listTextSpans(text.slice(cuts.at(-1)?.end ?? 0)),
  ];
};

interface StatementSpans {
  readonly demand: readonly StatementSpan[];
  readonly exempt: readonly StatementSpan[] | undefined;
}

const listStatementSpans = (statement: string): StatementSpans => {
  const parts = splitExempt(statement);

  return {
    demand: listPartSpans(parts.demand, 0),
    exempt:
      parts.exempt === undefined
        ? undefined
        : listPartSpans(parts.exempt, statement.length - parts.exempt.length),
  };
};

export type { InlineSpan, StatementSpan, TextSpan };
export {
  listBareParameterReads,
  listBoldTerms,
  listCodeSpans,
  listParameterReads,
  listStatementSpans,
  maskCode,
  maskSpans,
  PartKind,
  removeBold,
  removeCode,
  splitExempt,
};
