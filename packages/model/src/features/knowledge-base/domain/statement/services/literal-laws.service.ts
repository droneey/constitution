import type { ConceptRecord } from '../../concept/value-objects';
import { ConceptGraph } from '../../concept/value-objects';
import { BookLiterals } from '../../contents/value-objects';
import { checkHoldsMark, GlobItem, MarkerForm, parameterMark } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import type { MarkerRecord } from '../../marker/value-objects';
import { ValueKind } from '../../parameter/value-objects';
import type { GlobList } from '../../place/value-objects';
import { decideGlobList, readGlobList } from '../../place/value-objects';
import { Place, Placed } from '../../record/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import { createPlaceSight } from '../../scope/value-objects';
import { compareCodePoints, escapeRegex } from '../../shared/utils';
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
  readonly globs: GlobList;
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
            globs: readGlobList(globs),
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

      return hits.length > 0 && !hits.some((marker) => sees(Placed.createAlone(words.book, marker)))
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

// Why: a parameter with no subject named may bear on any concept.
const checkMayBear = (
  graph: ConceptGraph,
  concept: string,
  subjects: ReadonlySet<string> | undefined,
): boolean =>
  subjects === undefined ||
  subjects.values().some((subject) => ConceptGraph.checkIsKin(graph, concept, subject));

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
    .filter((parameter) => parameter.type === ValueKind.Text)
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
      .filter(
        (parameter) => !own.has(parameter.id) && sees(Placed.createAlone(words.book, parameter)),
      )
      .filter(
        (parameter) =>
          subject === undefined || checkMayBear(words.graph, subject, subjects.get(parameter.id)),
      )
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
  ].filter((parameter) => parameter.type === ValueKind.Text);

  return concepts.flatMap((concept) => {
    const placed = Placed.createAlone(words.book, concept);
    const sees = createPlaceSight(words.shelf, placed);
    const chapters = Shelf.closeChapters(words.shelf, [
      placed.home,
    ]);
    // Stryker disable next-line StringLiteral: a text with no backtick holds no code span, as no definition holds one
    const spans = listCodeSpans(concept.definition ?? '');

    return [
      ...new Set(
        textParameters
          .filter(
            (parameter) =>
              checkMayBear(words.graph, concept.id, subjects.get(parameter.id)) &&
              sees(Placed.createAlone(words.book, parameter)),
          )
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

export {
  listBareParameterFindings,
  listDefaultFindings,
  listLiteralInStatementFindings,
  listRuleIdFindings,
  listSpanFindings,
};
