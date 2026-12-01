import type { ConceptRecord } from '../../concept/value-objects';
import { ConceptGraph } from '../../concept/value-objects';
import type { FactTypeRecord } from '../../fact-type/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import { Placed, RecordId } from '../../record/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import type { Sight } from '../../scope/value-objects';
import { createPlaceSight } from '../../scope/value-objects';
import { compareCodePoints, listReachedNodes } from '../../shared/utils';
import type { ChapterId } from '../../shelf/value-objects';
import { removeBold } from '../../statement/value-objects';
import type { DefinitionTerms, RuleTerms } from '../value-objects';
import { BookWords, normalizeWord } from '../value-objects';

interface SharedWord {
  readonly first: ConceptRecord;
  readonly second: ConceptRecord;
  readonly word: string;
}

const listWords = (concept: ConceptRecord): ReadonlySet<string> =>
  new Set(
    [
      concept.preferred ?? [],
      concept.admitted,
    ]
      .flat()
      .map(normalizeWord),
  );

const listSharedWords = (words: BookWords): readonly SharedWord[] => {
  const named = [
    ...words.concepts.values(),
  ].map((concept) => ({
    concept,
    words: listWords(concept),
  }));

  return [
    ...new Set(
      named.flatMap((each) => [
        ...each.words,
      ]),
    ),
  ].flatMap((word) => {
    const owners = named
      .filter((each) => each.words.has(word))
      .map((each) => each.concept)
      .sort((a, b) => compareCodePoints(a.id, b.id));

    return owners.flatMap((first, index) =>
      owners.slice(index + 1).map((second) => ({
        first,
        second,
        word,
      })),
    );
  });
};

interface KinWord {
  readonly concept: ConceptRecord;
  readonly other: ConceptRecord;
}

const checkIsKinWord = (words: BookWords, word: string, { concept, other }: KinWord): boolean =>
  concept.admitted.some((admitted) => normalizeWord(admitted) === word) &&
  ConceptGraph.checkIsKin(words.graph, concept.id, other.id);

const dropWith = (placed: Placed): Placed => ({
  ...placed,
  with: new Set<ChapterId>(),
});

const listWordFindings = (words: BookWords, rules: readonly RuleRecord[]): readonly Finding[] => {
  const ruleSights = rules.map((rule) =>
    createPlaceSight(words.shelf, Placed.create(words.book, rule)),
  );

  // Why: two required books' concepts that share a word are those books' concern, judged by their own checks.
  return listSharedWords(words)
    .filter(
      ({ first, second }) =>
        !(RecordId.checkIsQualified(first.id) && RecordId.checkIsQualified(second.id)),
    )
    .flatMap(({ first, second, word }) => {
      const kin = [
        {
          concept: first,
          other: second,
        },
        {
          concept: second,
          other: first,
        },
      ].filter((pair) => checkIsKinWord(words, word, pair));

      if (kin.length > 0) {
        return kin.map(({ concept, other }) =>
          createFinding(LawFamily.KinWords, FindingCode.AdmittedIsKinWord, {
            detail: [
              word,
              other.id,
            ],
            subject: concept.id,
          }),
        );
      }

      const firstPlaced = BookWords.placeConcept(words, first);
      const secondPlaced = BookWords.placeConcept(words, second);
      const meet =
        createPlaceSight(words.shelf, dropWith(firstPlaced))(secondPlaced) ||
        createPlaceSight(words.shelf, dropWith(secondPlaced))(firstPlaced) ||
        ruleSights.some((sight: Sight) => sight(firstPlaced) && sight(secondPlaced));

      return meet
        ? [
            createFinding(LawFamily.Words, FindingCode.WordNamesTwoConcepts, {
              detail: [
                first.id,
                second.id,
              ],
              subject: word,
            }),
          ]
        : [];
    });
};

const listTermFindings = (
  rule: RuleRecord,
  terms: RuleTerms,
): {
  readonly findings: readonly Finding[];
  readonly notes: readonly Finding[];
} => ({
  findings: [
    ...terms.nothing.map((word) =>
      createFinding(LawFamily.Terms, FindingCode.BoldNamesNothing, {
        detail: [
          word,
        ],
        subject: rule.id,
      }),
    ),
    ...terms.admitted.map(({ concept, word }) =>
      createFinding(LawFamily.Lints, FindingCode.AdmittedWord, {
        detail: [
          word,
          concept,
        ],
        subject: rule.id,
      }),
    ),
  ],
  notes: [
    ...terms.unmarked.map((word) =>
      createFinding(LawFamily.Notes, FindingCode.TermUnmarked, {
        detail: [
          word,
        ],
        subject: rule.id,
      }),
    ),
    ...terms.ambiguous.map((word) =>
      createFinding(LawFamily.Notes, FindingCode.WordSenseToCheck, {
        detail: [
          word,
        ],
        subject: rule.id,
      }),
    ),
  ],
});

interface AboutQuestion {
  readonly factTypes: ReadonlyMap<string | undefined, FactTypeRecord>;
  readonly rule: RuleRecord;
  readonly uses: ReadonlySet<string>;
}

const listAboutFindings = (words: BookWords, question: AboutQuestion): readonly Finding[] => {
  const { role } = question.rule.about;
  const concepts: ReadonlyMap<string | undefined, ConceptRecord> = words.concepts;
  const concept = concepts.get(question.rule.about.concept)?.id;
  const factType = question.factTypes.get(question.rule.factType);
  const played = factType?.roles.find((each) => each.id === role);
  const subject = question.rule.id;

  return [
    ...(factType !== undefined && role !== undefined && played === undefined
      ? [
          createFinding(LawFamily.About, FindingCode.AboutNotRole, {
            detail: [
              factType.id,
              role,
            ],
            subject,
          }),
        ]
      : []),
    ...(concept !== undefined &&
    played !== undefined &&
    words.concepts.has(played.concept) &&
    !ConceptGraph.checkIsKindOf(words.graph, {
      concept,
      genus: played.concept,
    })
      ? [
          createFinding(LawFamily.About, FindingCode.AboutNotKind, {
            detail: [
              concept,
              played.concept,
            ],
            subject,
          }),
        ]
      : []),
    ...(concept !== undefined &&
    ![
      ...question.uses,
    ].some((used) =>
      ConceptGraph.checkIsKindOf(words.graph, {
        concept: used,
        genus: concept,
      }),
    )
      ? [
          createFinding(LawFamily.About, FindingCode.AboutNotUsed, {
            detail: [
              concept,
            ],
            subject,
          }),
        ]
      : []),
  ];
};

const MIN_WORDS = 6;

const NEAR = 0.85;

const listStatementWords = (statement: string): ReadonlySet<string> =>
  new Set(
    Array.from(
      removeBold(statement)
        .toLowerCase()
        .matchAll(/[a-z][a-z'-]+/g),
      ([word]) => word,
    ),
  );

const checkIsNear = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean => {
  const shared = [
    ...a,
  ].filter((word) => b.has(word)).length;

  return shared / (a.size + b.size - shared) >= NEAR;
};

const listNearDuplicateNotes = (rules: readonly RuleRecord[]): readonly Finding[] => {
  const targets: ReadonlyMap<string | undefined, readonly (string | undefined)[]> = new Map(
    rules.map((rule) => [
      rule.id,
      [
        rule.tightens,
      ],
    ]),
  );

  const checkIsChained = ({ from, to }: { readonly from: string; readonly to: string }): boolean =>
    listReachedNodes<string | undefined>(
      [
        from,
      ],
      (node) => targets.get(node),
    ).has(to);

  const read = rules
    .map((rule) => ({
      factType: rule.factType,
      id: rule.id,
      words: listStatementWords(rule.statement),
    }))
    .filter((rule) => rule.words.size >= MIN_WORDS && rule.factType !== undefined);

  return read.flatMap((a, index) =>
    read
      .slice(index + 1)
      .filter(
        (b) =>
          a.factType === b.factType &&
          checkIsNear(a.words, b.words) &&
          !checkIsChained({
            from: a.id,
            to: b.id,
          }) &&
          !checkIsChained({
            from: b.id,
            to: a.id,
          }),
      )
      .map((b) => {
        const ids: [
          string,
          string,
        ] = [
          a.id,
          b.id,
        ];
        const [first, second] = ids.sort(compareCodePoints);

        return createFinding(LawFamily.Notes, FindingCode.NearDuplicateUnlinked, {
          detail: [
            second,
          ],
          subject: first,
        });
      }),
  );
};

interface ConceptDefinition {
  readonly concept: ConceptRecord;
  readonly terms: DefinitionTerms;
}

const listDefinitionFindings = (definitions: readonly ConceptDefinition[]): readonly Finding[] =>
  definitions.flatMap(({ concept, terms }) =>
    terms.nothing.map((word) =>
      createFinding(LawFamily.Terms, FindingCode.DefinitionNamesNothing, {
        detail: [
          word,
        ],
        subject: concept.id,
      }),
    ),
  );

export type { ConceptDefinition };
export {
  listAboutFindings,
  listDefinitionFindings,
  listNearDuplicateNotes,
  listTermFindings,
  listWordFindings,
};
