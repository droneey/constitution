import type { Contents } from '../../contents/value-objects';
import { getRuleName } from '../../contents/value-objects';
import { RecordField } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, FindingReason, LawFamily } from '../../finding/value-objects';
import { RecordId } from '../../record/value-objects';
import { Level } from '../../rule/value-objects';
import { checkIsBound } from '../../scope/services';
import type { Shelf } from '../../shelf/value-objects';
import { ChapterId } from '../../shelf/value-objects';
import type { Declaration } from '../value-objects';
import { checkIsOverrideLevel, DeclarationRecord, OverrideLevel } from '../value-objects';

const listUnmetFindings = (
  shelf: Shelf,
  name: string,
  declaration: Declaration,
): readonly Finding[] =>
  [
    ...declaration.chapters,
  ].flatMap((chapter) => {
    const found = shelf.chapters.get(chapter);

    return found === undefined
      ? []
      : [
          ...new Set([
            ...found.requires,
            ...found.parents,
          ]),
        ]
          .filter((other) => !declaration.chapters.has(other))
          .map((other) =>
            createFinding(LawFamily.Dependencies, FindingCode.RequiresUnmet, {
              detail: [
                chapter,
                other,
              ],
              subject: name,
            }),
          );
  });

const listIdleOverrideFindings = (
  contents: Contents,
  name: string,
  declaration: Declaration,
): readonly Finding[] => {
  const unturned: Declaration = {
    ...declaration,
    // Stryker disable next-line ArrayDeclaration: the mutant's text names no rule of a book
    off: [],
  };

  return [
    ...declaration.off,
    ...declaration.lowered,
  ].flatMap((override) => {
    const found = contents.records.get(getRuleName(override.rule));

    return found === undefined ||
      !contents.rules.has(override.rule) ||
      found.placed.book !== override.book ||
      checkIsBound(contents.shelf, unturned, {
        id: override.rule,
        placed: found.placed,
      })
      ? []
      : [
          createFinding(LawFamily.Names, FindingCode.OverrideBindsNothing, {
            detail: [
              override.rule,
            ],
            subject: name,
          }),
        ];
  });
};

const listOverrideFindings = (
  record: DeclarationRecord,
  contents: Contents,
): readonly Finding[] => [
  ...record.overrides
    .filter((override) => !RecordId.checkIsQualified(override.rule))
    .map((override) =>
      createFinding(LawFamily.Records, FindingCode.BadValue, {
        detail: [
          FindingReason.OverrideNotQualified,
          RecordField.Overrides,
          override.rule,
        ],
        subject: record.name,
      }),
    ),
  ...DeclarationRecord.readOverrides(record)
    .filter(
      (override) =>
        !checkIsOverrideLevel(override.level) ||
        (override.level === OverrideLevel.Should &&
          contents.rules.get(override.rule)?.level === Level.Should),
    )
    .map((override) =>
      createFinding(LawFamily.Records, FindingCode.OverrideNotLower, {
        detail: [
          override.rule,
          ...(override.level === undefined
            ? []
            : [
                override.level,
              ]),
        ],
        subject: record.name,
      }),
    ),
];

const listNamesFindings = (record: DeclarationRecord, contents: Contents): readonly Finding[] =>
  [
    ...record.chapters
      .filter((chapter) => !ChapterId.checkIsAmong(chapter, contents.shelf.chapters))
      .map((chapter) => [
        RecordField.Chapters,
        chapter,
      ]),
    ...DeclarationRecord.readOverrides(record)
      .filter((override) => !contents.records.has(getRuleName(override.rule)))
      .map((override) => [
        RecordField.Overrides,
        override.rule,
      ]),
  ].map((detail) =>
    createFinding(LawFamily.Names, FindingCode.NamesNothing, {
      detail: [
        'declaration',
        ...detail,
      ],
      subject: record.name,
    }),
  );

export { listIdleOverrideFindings, listNamesFindings, listOverrideFindings, listUnmetFindings };
