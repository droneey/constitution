import { checkFields, listRequirementFindings, readRequirements } from '../../document/services';
import type { YamlMap } from '../../document/value-objects';
import {
  createRecordFinding,
  GlobItem,
  MarkNamespace,
  RecordField,
  RecordShape,
  writeMarkOpening,
  YamlRead,
  YamlValue,
} from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { FindingCode, FindingReason } from '../../finding/value-objects';
import type { Requirement } from '../../shelf/value-objects';
import type { DeclarationRecord, OverrideRecord } from '../value-objects';

const overrideFields: ReadonlySet<string> = new Set([
  RecordField.Rule,
  RecordField.Level,
  RecordField.Reason,
]);

const checkDataItem = (name: string, member: YamlValue, index: number): readonly Finding[] => {
  if (typeof member !== 'string' || GlobItem.checkIsEmpty(member)) {
    return [
      createRecordFinding(FindingCode.BadValue, name, [
        FindingReason.GlobExpected,
        `data[${index}]`,
      ]),
    ];
  }

  if (GlobItem.checkHasBrace(member)) {
    return [
      createRecordFinding(FindingCode.BadValue, name, [
        FindingReason.BraceInGlob,
        `data[${index}]`,
      ]),
    ];
  }

  return member.includes(writeMarkOpening(MarkNamespace.Marker))
    ? [
        createRecordFinding(FindingCode.BadValue, name, [
          FindingReason.ReferenceInData,
          `data[${index}]`,
        ]),
      ]
    : [];
};

const readOverride = (member: YamlValue): OverrideRecord | undefined => {
  if (!YamlValue.checkIsMap(member)) {
    return;
  }

  const rule = YamlValue.asText(member.get(RecordField.Rule));

  return rule !== undefined &&
    [
      ...member.keys(),
    ].every((field) => overrideFields.has(field))
    ? {
        level: YamlValue.asText(member.get(RecordField.Level)),
        reason: YamlValue.asText(member.get(RecordField.Reason)),
        rule,
      }
    : undefined;
};

const checkDeclarationItems = (
  name: string,
  fields: YamlMap,
  books: readonly (Requirement | undefined)[],
): readonly Finding[] => [
  ...YamlValue.listItems(fields.get(RecordField.Data)).flatMap((member, index) =>
    checkDataItem(name, member, index + 1),
  ),
  ...listRequirementFindings(name, RecordField.Books, books),
  ...YamlValue.listItems(fields.get(RecordField.Overrides)).flatMap((member, index) => {
    const override = readOverride(member);

    if (override === undefined) {
      return [
        createRecordFinding(FindingCode.WrongType, name, [
          FindingReason.OverrideExpected,
          `overrides[${index + 1}]`,
        ]),
      ];
    }

    return override.reason === undefined || override.reason.trim() === ''
      ? [
          createRecordFinding(FindingCode.OverrideWithoutReason, name, [
            override.rule,
          ]),
        ]
      : [];
  }),
];

const readDeclaration = (
  name: string,
  decoded: YamlRead,
): {
  readonly findings: readonly Finding[];
  readonly record: DeclarationRecord | undefined;
} => {
  if (!decoded.isRead) {
    return {
      findings: [
        createRecordFinding(FindingCode.Unreadable, name, YamlRead.listRefusal(decoded)),
      ],
      record: undefined,
    };
  }

  const fields = decoded.value;

  if (!YamlValue.checkIsMap(fields)) {
    return {
      findings: [
        createRecordFinding(FindingCode.NotRecord, name, YamlValue.listKind(fields)),
      ],
      record: undefined,
    };
  }

  const books = readRequirements(fields.get(RecordField.Books));

  return {
    findings: [
      ...checkFields(RecordShape.Declaration, {
        fields: fields,
        subject: name,
      }),
      ...checkDeclarationItems(name, fields, books),
    ],
    record: {
      books: books.filter((book) => book !== undefined),
      chapters: YamlValue.listTexts(fields.get(RecordField.Chapters)),
      data: YamlValue.listTexts(fields.get(RecordField.Data)),
      name,
      overrides: YamlValue.listItems(fields.get(RecordField.Overrides))
        .map(readOverride)
        .filter((override): override is OverrideRecord => override !== undefined),
    },
  };
};

export { readDeclaration };
