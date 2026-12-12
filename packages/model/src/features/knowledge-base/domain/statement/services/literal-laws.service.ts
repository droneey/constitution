import type { ConceptRecord } from '../../concept/value-objects';
import { ConceptGraph } from '../../concept/value-objects';
import { BookLiterals } from '../../contents/value-objects';
import { checkHoldsMark, GlobItem, MarkerForm, parameterMark } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import {
  createFinding,
  FindingCode,
  FindingReason,
  LawFamily,
  SHOWN_UTF16_UNITS,
} from '../../finding/value-objects';
import type { MarkerRecord } from '../../marker/value-objects';
import { MarkerPattern } from '../../marker/value-objects';
import { ParameterType } from '../../parameter/value-objects';
import { decideGlobList } from '../../place/value-objects';
import { presetsLayout } from '../../preset/value-objects';
import { Place, Placed } from '../../record/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import { createPlaceSight } from '../../scope/value-objects';
import { compareCodePoints, escapeRegex } from '../../shared/utils';
import type { BookId } from '../../shelf/value-objects';
import { Shelf } from '../../shelf/value-objects';
import type { BookWords } from '../../vocabulary/value-objects';
import {
  listBareParameterReads,
  listCodeSpans,
  listParameterReads,
  removeCode,
} from '../value-objects';

// Why: a name holding a space is no path, so the media type's parameters follow its `;` at once.
const MEDIA_TYPE =
  /^(?:application|text|image|audio|video|font|model|multipart|message)\/[\w.+-]+(?:;.*)?$/;

// Why: a sight reads only the place of what it sees,
// and a reader placed so states no conditions of its own.
const placeAlone = (
  book: BookId | undefined,
  record: {
    readonly id: string;
    readonly place: Place;
  },
): Placed =>
  Placed.create(book, {
    id: record.id,
    place: record.place,
    // Stryker disable next-line ArrayDeclaration: a chapter's id holds no space, so the mutant's text names no chapter
    with: [],
  });

const listRuleIdFindings = (literals: BookLiterals): readonly Finding[] => {
  const ids = new Set(literals.rules.map((rule) => rule.id));

  return literals.rules.flatMap((rule) =>
    [
      ...new Set(rule.statement.matchAll(/[\w-]+/g).map((match) => match[0])),
    ]
      .filter((word) => ids.has(word))
      .sort((a, b) => b.length - a.length || compareCodePoints(a, b))
      .map((other) =>
        createFinding(LawFamily.Lints, FindingCode.RuleIdInStatement, {
          detail: [
            other,
          ],
          subject: rule.id,
        }),
      ),
  );
};

const listBareParameterFindings = (rules: readonly RuleRecord[]): readonly Finding[] =>
  rules.flatMap((rule) =>
    [
      ...listBareParameterReads(rule.statement),
    ]
      .sort(compareCodePoints)
      .map((parameter) =>
        createFinding(LawFamily.Lints, FindingCode.ParameterOutsideCode, {
          detail: [
            parameter,
          ],
          subject: rule.id,
        }),
      ),
  );

const listLiteralInStatementFindings = (literals: BookLiterals): readonly Finding[] => {
  const bookChapters = [
    ...literals.chapters.keys(),
  ];

  return literals.rules.flatMap((rule) => {
    const spans = listCodeSpans(rule.statement);
    const prose = removeCode(rule.statement);

    return [
      ...listParameterReads(rule.statement),
    ]
      .sort(compareCodePoints)
      .flatMap((parameter) =>
        [
          ...new Set(
            BookLiterals.listParameterValues(literals, {
              chapters: bookChapters,
              isScalar: false,
              parameter,
            })
              .filter(
                (literal): literal is number | string =>
                  typeof literal === 'number' || typeof literal === 'string',
              )
              .filter(
                (literal) =>
                  spans.has(String(literal)) ||
                  (Number.isInteger(literal) &&
                    new RegExp(
                      String.raw`(?<![\w.{-])${escapeRegex(String(literal))}(?![\w}-])`,
                    ).test(prose)),
              )
              .map(String),
          ),
        ].map((literal) =>
          createFinding(LawFamily.Lints, FindingCode.LiteralInStatement, {
            detail: [
              parameter,
              literal,
            ],
            subject: rule.id,
          }),
        ),
      );
  });
};

const listImposedMarkers = (
  literals: BookLiterals,
): readonly {
  readonly globs: readonly string[];
  readonly marker: MarkerRecord;
}[] =>
  literals.markers.flatMap((marker) => {
    if (marker.pattern?.form !== MarkerForm.Glob) {
      return [];
    }

    const { globs } = marker.pattern;
    const isImposed = !(
      globs.some(checkHoldsMark) ||
      globs.some(
        (glob) =>
          !GlobItem.checkIsNegated(glob) && /[*?{[]/.test(glob.slice(glob.lastIndexOf('/') + 1)),
      )
    );

    return isImposed
      ? [
          {
            globs,
            marker,
          },
        ]
      : [];
  });

const getLiteralCode = (
  spans: ReadonlySet<string>,
  written: {
    readonly isName: boolean;
    readonly word: string;
  },
): FindingCode | undefined => {
  if (spans.has(`${written.word.replace(/\/+$/, '')}/`)) {
    return FindingCode.LiteralHouseForm;
  }

  if (!spans.has(written.word)) {
    return;
  }

  return written.isName ? FindingCode.LiteralIsName : FindingCode.LiteralHouseForm;
};

const readSpanPath = (span: string): string | undefined => {
  const name = span.replaceAll(parameterMark, '{$1}');
  const path = name.replace(/^(?:\.\/|\/)+/, '');
  const isPath =
    /[./]/.test(name) &&
    !name.includes(' ') &&
    !MEDIA_TYPE.test(name) &&
    /^(?:\*\*\/)*[^*?[]*$/.test(name) &&
    path !== '';

  return isPath ? path : undefined;
};

const listUnownedFindings = (
  words: BookWords,
  rule: RuleRecord,
  imposed: ReturnType<typeof listImposedMarkers>,
): readonly Finding[] => {
  const sees = createPlaceSight(words.shelf, Placed.create(words.book, rule));

  return [
    ...listCodeSpans(rule.statement),
  ]
    .sort(compareCodePoints)
    .flatMap((span) => {
      const path = readSpanPath(span);
      const hits =
        path === undefined
          ? []
          : imposed
              .filter((each) => decideGlobList(each.globs, path).isMarked)
              .map((each) => each.marker);

      return hits.length > 0 && !hits.some((marker) => sees(placeAlone(words.book, marker)))
        ? [
            createFinding(LawFamily.Lints, FindingCode.LiteralNotOwned, {
              detail: [
                span,
                [
                  ...new Set(hits.map((marker) => Place.getName(marker.place))),
                ]
                  .sort(compareCodePoints)
                  .join(','),
              ],
              subject: rule.id,
            }),
          ]
        : [];
    });
};

const listSpanFindings = (
  words: BookWords,
  literals: BookLiterals,
): {
  readonly findings: readonly Finding[];
  readonly notes: readonly Finding[];
} => {
  const subjects = BookLiterals.listParameterSubjects(literals);
  const names = BookLiterals.listNameParameters(literals);
  const imposed = listImposedMarkers(literals);
  const textParameters = [
    ...literals.parameters.values(),
  ]
    .filter((parameter) => parameter.type === ParameterType.Text)
    .sort((a, b) => compareCodePoints(a.id, b.id));
  const forms = literals.rules.flatMap((rule) => {
    const placed = Placed.create(words.book, rule);
    const sees = createPlaceSight(words.shelf, placed);
    const chapters = Shelf.closeChapters(words.shelf, [
      placed.home,
      ...placed.with,
    ]);
    const own = listParameterReads(rule.statement);
    const spans = listCodeSpans(rule.statement);
    const subject = rule.about.concept;

    return textParameters
      .filter((parameter) => !own.has(parameter.id) && sees(placeAlone(words.book, parameter)))
      .filter((parameter) => {
        const named = subjects.get(parameter.id);

        return (
          subject === undefined ||
          named === undefined ||
          named.values().some((concept) => ConceptGraph.checkIsKin(words.graph, subject, concept))
        );
      })
      .flatMap((parameter) =>
        [
          ...BookLiterals.listParameterWords(literals, parameter.id, {
            chapters,
            isScalar: true,
          }),
        ].map((word) => ({
          code: getLiteralCode(spans, {
            isName: names.has(parameter.id),
            word,
          }),
          detail: [
            parameter.id,
            word,
          ],
          subject: rule.id,
        })),
      );
  });

  const listFindings = (code: FindingCode): readonly Finding[] =>
    forms
      .filter((form) => form.code === code)
      .map((form) =>
        createFinding(LawFamily.Lints, code, {
          detail: form.detail,
          subject: form.subject,
        }),
      );

  return {
    findings: [
      ...listFindings(FindingCode.LiteralHouseForm),
      ...literals.rules.flatMap((rule) => listUnownedFindings(words, rule, imposed)),
    ],
    notes: listFindings(FindingCode.LiteralIsName),
  };
};

const listDefaultFindings = (
  words: BookWords,
  literals: BookLiterals,
  concepts: readonly ConceptRecord[],
): readonly Finding[] => {
  const subjects = BookLiterals.listParameterSubjects(literals);
  const textParameters = [
    ...literals.parameters.values(),
  ].filter((parameter) => parameter.type === ParameterType.Text);

  return concepts.flatMap((concept) => {
    const placed = placeAlone(words.book, concept);
    const sees = createPlaceSight(words.shelf, placed);
    const chapters = Shelf.closeChapters(words.shelf, [
      placed.home,
    ]);
    // Stryker disable next-line StringLiteral: a text with no backtick holds no code span, as no definition holds one
    const spans = listCodeSpans(concept.definition ?? '');

    return [
      ...new Set(
        textParameters
          .filter((parameter) => {
            const named = subjects.get(parameter.id);

            return (
              (named === undefined ||
                named
                  .values()
                  .some((other) => ConceptGraph.checkIsKin(words.graph, concept.id, other))) &&
              sees(placeAlone(words.book, parameter))
            );
          })
          .flatMap((parameter) => [
            ...BookLiterals.listParameterWords(literals, parameter.id, {
              chapters,
              isScalar: true,
            }),
          ])
          .filter((word) => spans.has(word)),
      ),
    ].map((word) =>
      createFinding(LawFamily.Defaults, FindingCode.DefinitionHoldsDefault, {
        detail: [
          word,
        ],
        subject: concept.id,
      }),
    );
  });
};

const listLayoutFindings = (markers: readonly MarkerRecord[]): readonly Finding[] =>
  markers.flatMap((marker) => {
    const pattern = MarkerPattern.listTexts(marker.pattern).join('\n').match(presetsLayout)?.[0];

    return [
      ...[
        ...marker.positives.map((fixture) => ({
          fixture,
          side: FindingReason.PosFixture,
        })),
        ...marker.negatives.map((fixture) => ({
          fixture,
          side: FindingReason.NegFixture,
        })),
      ]
        .filter(({ fixture }) => presetsLayout.test(fixture))
        .map(({ fixture, side }) => [
          fixture.slice(0, SHOWN_UTF16_UNITS),
          side,
        ]),
      ...(pattern === undefined
        ? []
        : [
            [
              pattern,
              FindingReason.Pattern,
            ],
          ]),
    ].map((detail) =>
      createFinding(LawFamily.Lints, FindingCode.LayoutRestated, {
        detail: [
          'marker',
          ...detail,
        ],
        subject: marker.id,
      }),
    );
  });

export {
  listBareParameterFindings,
  listDefaultFindings,
  listLayoutFindings,
  listLiteralInStatementFindings,
  listRuleIdFindings,
  listSpanFindings,
};
