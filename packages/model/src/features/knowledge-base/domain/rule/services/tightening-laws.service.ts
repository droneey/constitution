import { ConceptGraph } from '../../concept/value-objects';
import type { Contents } from '../../contents/value-objects';
import { getRuleName } from '../../contents/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import { Placed } from '../../record/value-objects';
import { checkIsPlaceSeen, getPlacedConditions } from '../../scope/value-objects';
import { listReachedNodes } from '../../shared/utils';
import type { RuleFacts } from '../value-objects';
import { Level } from '../value-objects';

const listTightened = (contents: Contents, rule: string): ReadonlySet<string> =>
  listReachedNodes(
    [
      rule,
    ],
    (target) => contents.rules.get(target)?.tightens,
  );

interface TighteningLink {
  readonly facts: RuleFacts;
  readonly rule: string;
  readonly target: string;
  readonly targetFacts: RuleFacts;
}

type Broken = readonly [
  FindingCode,
  ...string[],
];

const listBroken = (contents: Contents, link: TighteningLink): readonly Broken[] => {
  const { facts, rule, target, targetFacts } = link;
  const { about, factType, role } = facts;
  const links: readonly (Broken | undefined)[] = [
    listTightened(contents, target).has(rule)
      ? [
          FindingCode.Cycle,
        ]
      : undefined,
    role === undefined ||
    targetFacts.role === undefined ||
    role === targetFacts.role ||
    (facts.rolePosition !== undefined && facts.rolePosition === targetFacts.rolePosition)
      ? undefined
      : [
          FindingCode.RoleDiffers,
          role,
          targetFacts.role,
        ],
    targetFacts.level === Level.Must && facts.level === Level.Should
      ? [
          FindingCode.LevelWeaker,
        ]
      : undefined,
    factType === undefined ||
    targetFacts.factType === undefined ||
    factType === targetFacts.factType
      ? undefined
      : [
          FindingCode.FactTypeDiffers,
          factType,
          targetFacts.factType,
        ],
    about === undefined ||
    targetFacts.about === undefined ||
    ConceptGraph.checkIsKindOf(contents.concepts, {
      concept: about,
      genus: targetFacts.about,
    })
      ? undefined
      : [
          FindingCode.ConceptNotKind,
          about,
          targetFacts.about,
        ],
  ];

  return links.filter((broken) => broken !== undefined);
};

const listWiderChapters = (
  contents: Contents,
  {
    rule,
    target,
  }: {
    readonly rule: string;
    readonly target: string;
  },
): readonly string[] => {
  const placed = contents.records.get(getRuleName(rule))?.placed;
  const targetPlaced = contents.records.get(getRuleName(target))?.placed;

  if (placed === undefined || targetPlaced === undefined) {
    return [];
  }

  const own = getPlacedConditions(contents.shelf, placed);

  return [
    ...new Set([
      targetPlaced.home,
      ...targetPlaced.with,
    ]),
  ].filter((chapter) => !own.has(chapter));
};

const listTighteningFindings = (contents: Contents): readonly Finding[] =>
  [
    ...contents.rules,
  ].flatMap(([rule, facts]) =>
    [
      ...facts.tightens,
    ]
      .flatMap((target) => {
        const targetFacts = contents.rules.get(target);

        return targetFacts === undefined
          ? []
          : [
              {
                target,
                targetFacts,
              },
            ];
      })
      .flatMap(({ target, targetFacts }) => {
        const createTighteningFinding = (code: FindingCode, more: readonly string[]): Finding =>
          createFinding(LawFamily.Tightening, code, {
            detail: [
              target,
              ...more,
            ],
            subject: rule,
          });

        return [
          ...listBroken(contents, {
            facts,
            rule,
            target,
            targetFacts,
          }).map(([code, ...more]) => createTighteningFinding(code, more)),
          ...listWiderChapters(contents, {
            rule,
            target,
          }).map((chapter) =>
            createTighteningFinding(FindingCode.WhenWider, [
              chapter,
            ]),
          ),
        ];
      }),
  );

const listTightensScopeFindings = (contents: Contents): readonly Finding[] =>
  [
    ...contents.rules,
  ].flatMap(([rule, facts]) => {
    const placed = contents.records.get(getRuleName(rule))?.placed;

    return placed === undefined
      ? []
      : [
          ...facts.tightens,
        ].flatMap((target) => {
          const targetPlaced = contents.records.get(getRuleName(target))?.placed;

          return targetPlaced === undefined ||
            checkIsPlaceSeen(contents.shelf, {
              reader: placed,
              named: targetPlaced,
            })
            ? []
            : [
                createFinding(LawFamily.Names, FindingCode.TightensOutsideScope, {
                  detail: [
                    target,
                    Placed.getPlaceName({
                      reader: placed,
                      named: targetPlaced,
                    }),
                  ],
                  subject: rule,
                }),
              ];
        });
  });

export { listTighteningFindings, listTightensScopeFindings };
