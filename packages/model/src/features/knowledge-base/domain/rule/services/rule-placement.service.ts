import type { ConceptRecord } from '../../concept/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import { Place } from '../../record/value-objects';
import { checkIsMember, compareCodePoints } from '../../shared/utils';
import { ChapterId, coreChapter, Shelf } from '../../shelf/value-objects';
import type { RuleRecord } from '../value-objects';

type Placement =
  | {
      readonly home: ChapterId;
      readonly isDecided: true;
    }
  | {
      readonly isDecided: false;
      readonly tied: readonly ChapterId[];
    };

const placeRule = (
  shelf: Shelf,
  rule: RuleRecord,
  concepts: ReadonlyMap<string | undefined, ConceptRecord>,
): Placement => {
  // Why: the rule's own folder is a chapter even where its chapter.yaml is missing, which the finding `chapter-record-missing` reports.
  const known = [
    ...new Set([
      rule.place.chapter,
      ...ChapterId.readAll(rule.with),
    ]),
  ].filter((chapter) => chapter !== coreChapter);
  const top = known.filter(
    (chapter) => !known.some((other) => Shelf.checkIsMoreSpecific(shelf, other, chapter)),
  );
  const subject = concepts.get(rule.about.concept)?.place.chapter;
  const hits = top.filter((chapter) =>
    checkIsMember(
      [
        ...Shelf.closeChapters(shelf, [
          chapter,
        ]),
      ],
      subject,
    ),
  );
  const [home = coreChapter] = top.length === 1 ? top : hits;

  return top.length > 1 && hits.length !== 1
    ? {
        isDecided: false,
        tied: [
          ...top,
        ].sort(compareCodePoints),
      }
    : {
        home,
        isDecided: true,
      };
};

const listRulePlacementFindings = (
  shelf: Shelf,
  rules: readonly RuleRecord[],
  concepts: ReadonlyMap<string, ConceptRecord>,
): readonly Finding[] =>
  rules
    .filter((rule) => rule.with.every((chapter) => ChapterId.checkIsAmong(chapter, shelf.chapters)))
    .flatMap((rule) => {
      const placement = placeRule(shelf, rule, concepts);

      if (!placement.isDecided) {
        return [
          createFinding(LawFamily.Books, FindingCode.PlacementUndecided, {
            detail: placement.tied,
            subject: rule.id,
          }),
        ];
      }

      return placement.home === rule.place.chapter
        ? []
        : [
            createFinding(LawFamily.Books, FindingCode.Misplaced, {
              detail: [
                Place.getName(rule.place),
                Place.getName({
                  chapter: placement.home,
                  slice: rule.place.slice,
                }),
              ],
              subject: rule.id,
            }),
          ];
    });

export { listRulePlacementFindings };
