import type { ConceptRecord } from '../../concept/value-objects';
import { checkFields } from '../../document/services';
import type { Built, KeptEntry } from '../../document/value-objects';
import {
  createRecordFinding,
  RecordField,
  RecordShape,
  YamlValue,
} from '../../document/value-objects';
import type { FactTypeRecord, Role } from '../../fact-type/value-objects';
import type { Finding } from '../../finding/value-objects';
import { FindingCode, FindingReason } from '../../finding/value-objects';
import type { ParameterRecord } from '../../parameter/value-objects';
import { ORDERED_TIGHTENS, ParameterType, Tighten } from '../../parameter/value-objects';

const parameterEnums: ReadonlyMap<RecordField, ReadonlySet<string>> = new Map([
  [
    RecordField.Type,
    new Set<string>(Object.values(ParameterType)),
  ],
  [
    RecordField.Tighten,
    new Set<string>(ORDERED_TIGHTENS),
  ],
]);

const READING_ROLE = /(?<=<)[^<>]+(?=>)/g;

const buildConcept = (entry: KeptEntry): Built<ConceptRecord> => ({
  findings: checkFields(RecordShape.Concept, {
    fields: entry.fields,
    subject: entry.id,
  }),
  record: {
    admitted: YamlValue.listTexts(entry.fields.get(RecordField.Admitted)),
    definition: YamlValue.asText(entry.fields.get(RecordField.Definition)),
    id: entry.id,
    kindOf: YamlValue.asText(entry.fields.get(RecordField.KindOf)),
    partOf: YamlValue.listTexts(entry.fields.get(RecordField.PartOf)),
    place: entry.place,
    preferred: YamlValue.asText(entry.fields.get(RecordField.Preferred)),
    with: YamlValue.listTexts(entry.fields.get(RecordField.With)),
  },
});

const buildFactType = (entry: KeptEntry): Built<FactTypeRecord> => {
  const findings: Finding[] = [
    ...checkFields(RecordShape.FactType, {
      fields: entry.fields,
      subject: entry.id,
    }),
  ];
  const roles: Role[] = [];
  const roleIds = new Set<YamlValue>();

  YamlValue.listItems(entry.fields.get(RecordField.Roles)).forEach((role: YamlValue, index) => {
    const id = YamlValue.checkIsMap(role) ? role.get(RecordField.Id) : undefined;
    const concept = YamlValue.checkIsMap(role) ? role.get(RecordField.Concept) : undefined;

    roleIds.add(id);

    if (typeof id === 'string' && typeof concept === 'string') {
      roles.push({
        concept,
        id,
      });
    } else {
      findings.push(
        createRecordFinding(FindingCode.WrongType, entry.id, [
          FindingReason.RoleExpected,
          `roles[${index + 1}]`,
        ]),
      );
    }
  });

  const reading = YamlValue.asText(entry.fields.get(RecordField.Reading));

  for (const [named] of reading === undefined ? [] : reading.matchAll(READING_ROLE)) {
    if (!roleIds.has(named)) {
      findings.push(
        createRecordFinding(FindingCode.ReadingNamesNoRole, entry.id, [
          named,
        ]),
      );
    }
  }

  return {
    findings,
    record: {
      id: entry.id,
      place: entry.place,
      reading,
      roles,
      with: YamlValue.listTexts(entry.fields.get(RecordField.With)),
    },
  };
};

// Why: each ordered tightening compares the values of one type.
const tightenedTypes: Readonly<Partial<Record<Tighten, ParameterType>>> = {
  [Tighten.Higher]: ParameterType.Number,
  [Tighten.Lower]: ParameterType.Number,
  [Tighten.Subset]: ParameterType.List,
  [Tighten.Superset]: ParameterType.List,
};

const buildParameter = (entry: KeptEntry): Built<ParameterRecord> => {
  const type = YamlValue.findEnum(entry.fields.get(RecordField.Type), Object.values(ParameterType));
  const tighten = YamlValue.findEnum(entry.fields.get(RecordField.Tighten), ORDERED_TIGHTENS);
  const illegal =
    type !== undefined && tighten !== undefined && tightenedTypes[tighten] !== type
      ? [
          tighten,
          type,
        ]
      : [];

  return {
    findings: [
      ...checkFields(RecordShape.Parameter, {
        enums: parameterEnums,
        fields: entry.fields,
        subject: entry.id,
      }),
      ...(illegal.length > 0
        ? [
            createRecordFinding(FindingCode.BadValue, entry.id, [
              FindingReason.TightenOnType,
              RecordField.Tighten,
              ...illegal,
            ]),
          ]
        : []),
    ],
    record: {
      fallback: entry.fields.get(RecordField.Default) ?? undefined,
      id: entry.id,
      place: entry.place,
      tighten: tighten ?? Tighten.Unordered,
      type,
    },
  };
};

export { buildConcept, buildFactType, buildParameter };
