import { checkFields, listRequirementFindings } from '../../document/services';
import type { YamlMap } from '../../document/value-objects';
import {
  createRecordFinding,
  GlobItem,
  MarkNamespace,
  RecordField,
  RecordShape,
  writeMarkOpening,
  YamlRead,
  YamlReadStatus,
  YamlValue,
} from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { FindingCode, FindingReason } from '../../finding/value-objects';
import { BookItem } from '../../shelf/value-objects';
import type { DeclarationRecord, OverrideRecord } from '../value-objects';
import { getOverrideName, HookEvent, UnitHooks } from '../value-objects';

const overrideFields: ReadonlySet<string> = new Set([
  RecordField.Chapter,
  RecordField.Rule,
  RecordField.Level,
  RecordField.Reason,
]);

const checkExcludeItem = (name: string, member: YamlValue, index: number): readonly Finding[] => {
  if (typeof member !== 'string' || GlobItem.checkIsEmpty(member)) {
    return [
      createRecordFinding(FindingCode.BadValue, name, [
        FindingReason.GlobExpected,
        `exclude[${index}]`,
      ]),
    ];
  }

  // Why: `${unit.exclude}` hands each glob to a tool as text inside the tool's own form (`'!!…'`, `'!…'`), where a `!`
  // of the glob's own is no re-inclusion, as the model reads it, but a turned form.
  if (GlobItem.checkIsNegated(member)) {
    return [
      createRecordFinding(FindingCode.BadValue, name, [
        FindingReason.NegationInExclude,
        `exclude[${index}]`,
      ]),
    ];
  }

  if (GlobItem.checkHasBrace(member)) {
    return [
      createRecordFinding(FindingCode.BadValue, name, [
        FindingReason.BraceInGlob,
        `exclude[${index}]`,
      ]),
    ];
  }

  return member.includes(writeMarkOpening(MarkNamespace.Marker))
    ? [
        createRecordFinding(FindingCode.BadValue, name, [
          FindingReason.ReferenceInExclude,
          `exclude[${index}]`,
        ]),
      ]
    : [];
};

const readOverride = (member: YamlValue): OverrideRecord | undefined => {
  if (
    !(
      YamlValue.checkIsMap(member) &&
      [
        ...member.keys(),
      ].every((field) => overrideFields.has(field))
    )
  ) {
    return;
  }

  const rule = YamlValue.readAsText(member.get(RecordField.Rule));
  const chapter = YamlValue.readAsText(member.get(RecordField.Chapter));
  const fields = {
    level: YamlValue.readAsText(member.get(RecordField.Level)),
    reason: YamlValue.readAsText(member.get(RecordField.Reason)),
  };

  if (rule !== undefined && !member.has(RecordField.Chapter)) {
    return {
      ...fields,
      rule,
    };
  }

  return chapter !== undefined && !member.has(RecordField.Rule)
    ? {
        ...fields,
        chapter,
      }
    : undefined;
};

const readBookItems = (list: YamlValue): readonly (BookItem | undefined)[] =>
  YamlValue.listItems(list).map((member) =>
    typeof member === 'string' ? BookItem.read(member) : undefined,
  );

const checkHooks = (name: string, fields: YamlMap): readonly Finding[] =>
  [
    ...(YamlValue.readAsMap(fields.get(RecordField.Hooks)) ?? []),
  ].flatMap(([event, command]) => {
    const subject = `${RecordField.Hooks}.${event}`;

    if (!UnitHooks.checkIsEvent(event)) {
      return [
        createRecordFinding(FindingCode.ExtraField, name, [
          subject,
        ]),
      ];
    }

    return typeof command === 'string' && command.trim() !== ''
      ? []
      : [
          createRecordFinding(FindingCode.WrongType, name, [
            FindingReason.TextExpected,
            subject,
          ]),
        ];
  });

const readHooks = (decoded: YamlRead): UnitHooks => {
  const fields =
    // Stryker disable next-line ConditionalExpression: a refused read holds no value, which reads as no map either
    decoded.status === YamlReadStatus.Read ? YamlValue.readAsMap(decoded.value) : undefined;
  const command = YamlValue.readAsMap(fields?.get(RecordField.Hooks))?.get(
    HookEvent.PresetsWritten,
  );

  return typeof command === 'string' && command.trim() !== ''
    ? {
        presetsWritten: command,
      }
    : UnitHooks.none;
};

const checkDeclarationItems = (
  name: string,
  fields: YamlMap,
  books: readonly (BookItem | undefined)[],
): readonly Finding[] => [
  ...checkHooks(name, fields),
  ...YamlValue.listItems(fields.get(RecordField.Exclude)).flatMap((member, index) =>
    checkExcludeItem(name, member, index + 1),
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
            getOverrideName(override),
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
  if (decoded.status === YamlReadStatus.Refused) {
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

  const books = readBookItems(fields.get(RecordField.Books));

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
      exclude: YamlValue.listTexts(fields.get(RecordField.Exclude)),
      name,
      overrides: YamlValue.listItems(fields.get(RecordField.Overrides))
        .map(readOverride)
        .filter((override): override is OverrideRecord => override !== undefined),
    },
  };
};

export { readDeclaration, readHooks };
