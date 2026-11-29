import type { Contents } from '../../contents/value-objects';
import { RecordKey, RecordKind, SCOPED_VIAS } from '../../contents/value-objects';
import type { Finding } from '../../finding/value-objects';
import {
  createFinding,
  FindingCode,
  LawFamily,
  listDistinctFindings,
} from '../../finding/value-objects';
import { Placed } from '../../record/value-objects';
import { checkIsMember } from '../../shared/utils';
import { Shelf } from '../../shelf/value-objects';
import { checkIsInScope, checkIsPlaceSeen, getConditions } from '../value-objects';

const listScopeFindings = (contents: Contents): readonly Finding[] =>
  contents.references
    .filter((reference) => checkIsMember(SCOPED_VIAS, reference.via))
    .flatMap((reference) => {
      const from = contents.records.get(RecordKey.getName(reference.from))?.placed;
      const to = contents.records.get(RecordKey.getName(reference.to))?.placed;

      if (from === undefined || to === undefined || checkIsInScope(contents.shelf, from, to)) {
        return [];
      }

      const conditions = getConditions(contents.shelf, from);

      const findingOf = (place: string): Finding =>
        createFinding(LawFamily.Scope, FindingCode.RefersOutsideScope, {
          detail: [
            reference.via,
            reference.to.id,
            place,
          ],
          subject: reference.from.id,
        });

      // Why: a place at the chapter level is named as its chapter, which its with may name as well.
      return listDistinctFindings([
        ...(checkIsPlaceSeen(contents.shelf, from, to)
          ? []
          : [
              findingOf(Placed.getPlaceName(from, to)),
            ]),
        ...[
          ...to.with,
        ]
          .filter((chapter) => !conditions.has(chapter))
          .map(findingOf),
      ]);
    });

// Why: a rule lies where the placement law puts it, by its own conditions and its subject, so this law leaves rules
// to it.
const listMisplacedFindings = (contents: Contents): readonly Finding[] =>
  [
    ...contents.records.values(),
  ]
    .filter(({ key }) => key.kind !== RecordKind.Rule)
    .flatMap(({ key, placed }) =>
      [
        ...placed.with,
        ...placed.ruleConditions,
      ]
        .filter((chapter) => Shelf.checkIsMoreSpecific(contents.shelf, chapter, placed.home))
        .map((chapter) =>
          createFinding(LawFamily.Books, FindingCode.Misplaced, {
            detail: [
              key.kind,
              placed.home,
              chapter,
            ],
            subject: key.id,
          }),
        ),
    );

const listWithImpliedFindings = (contents: Contents): readonly Finding[] =>
  [
    ...contents.records.values(),
  ].flatMap(({ key, placed }) => {
    const items = [
      ...placed.with,
    ];
    const home = Shelf.closeChapters(contents.shelf, [
      placed.home,
    ]);

    const findingOf = (detail: readonly string[]): Finding =>
      createFinding(LawFamily.With, FindingCode.WithImplied, {
        detail,
        subject: key.id,
      });

    return listDistinctFindings([
      ...items
        .filter((chapter) => home.has(chapter))
        .map((chapter) =>
          findingOf([
            chapter,
            placed.home,
          ]),
        ),
      ...items.flatMap((chapter) =>
        items
          .filter(
            (other) => other !== chapter && Shelf.closeRequires(contents.shelf, other).has(chapter),
          )
          .map((other) =>
            findingOf([
              chapter,
              other,
            ]),
          ),
      ),
    ]);
  });

export { listMisplacedFindings, listScopeFindings, listWithImpliedFindings };
