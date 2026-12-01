import type { Finding } from '../../finding/value-objects';
import { FindingCode, FindingReason } from '../../finding/value-objects';
import { checkIsMember, compareCodePoints } from '../../shared/utils';
import { Requirement } from '../../shelf/value-objects';
import {
  createRecordFinding,
  DECLARATION_OPTIONAL_FIELDS,
  Fields,
  fieldsHoldingLists,
  fieldsHoldingMaps,
  fieldsOfForm,
  fieldsOfShape,
  GlobItem,
  MARKER_FORMS,
  MarkerForm,
  MarkNamespace,
  nullableFields,
  RecordField,
  RecordShape,
  referenceItem,
  textFields,
  WITH_SHAPES,
  writeMarkOpening,
  YamlValue,
} from '../value-objects';
import { listOutsideCore } from './regex-core.service';

type FieldName = RecordField | MarkerForm;

const IGNORED_FIELD_MARK = '_';

const sortWords = <TWord extends string>(words: Iterable<TWord>): TWord[] =>
  [
    ...words,
  ].sort(compareCodePoints);

interface FieldProblem {
  readonly code: FindingCode;
  readonly detail: readonly string[];
}

const listNotAllowed = (
  field: string,
  given: YamlValue,
  allowed: ReadonlySet<YamlValue> | undefined,
): readonly FieldProblem[] =>
  allowed === undefined || allowed.has(given)
    ? []
    : [
        {
          code: FindingCode.BadValue,
          detail: [
            FindingReason.ValueNotAllowed,
            field,
            ...YamlValue.listTexts([
              given,
            ]),
          ],
        },
      ];

const findExpectedKind = (field: RecordField, given: YamlValue): FindingReason | undefined => {
  if (fieldsHoldingLists.has(field) && !Array.isArray(given)) {
    return FindingReason.ListExpected;
  }

  if (fieldsHoldingMaps.has(field) && !YamlValue.checkIsMap(given)) {
    return FindingReason.MapExpected;
  }

  return textFields.has(field) && typeof given !== 'string'
    ? FindingReason.TextExpected
    : undefined;
};

const findNullableKind = (given: YamlValue): FindingReason | undefined =>
  given === undefined || typeof given === 'string' ? undefined : FindingReason.TextOrNoneExpected;

const checkFieldValue = (
  shape: RecordShape,
  field: RecordField,
  record: CheckedRecord,
): readonly FieldProblem[] => {
  const given = record.fields.get(field);
  const allowed = record.enums?.get(field);
  const isNullable = nullableFields[shape].has(field);
  const expected = isNullable ? findNullableKind(given) : findExpectedKind(field, given);

  if (expected !== undefined) {
    return [
      {
        code: FindingCode.WrongType,
        detail: [
          expected,
          field,
        ],
      },
    ];
  }

  return isNullable && given === undefined ? [] : listNotAllowed(field, given, allowed);
};

const checkGlobForm = (subject: string, raw: YamlValue): readonly Finding[] => {
  const globs = YamlValue.listItems(raw);

  if (
    globs.length === 0 ||
    !globs.every((glob): glob is string => typeof glob === 'string') ||
    globs.some(GlobItem.checkIsEmpty)
  ) {
    return [
      createRecordFinding(FindingCode.WrongType, subject, [
        FindingReason.GlobsExpected,
        MarkerForm.Glob,
      ]),
    ];
  }

  if (globs.some(GlobItem.checkHasBrace)) {
    return [
      createRecordFinding(FindingCode.BadValue, subject, [
        FindingReason.BraceInGlob,
        MarkerForm.Glob,
      ]),
    ];
  }

  return globs.some(
    (glob) => glob.includes(writeMarkOpening(MarkNamespace.Marker)) && !referenceItem.test(glob),
  )
    ? [
        createRecordFinding(FindingCode.BadValue, subject, [
          FindingReason.ReferenceNotWhole,
          MarkerForm.Glob,
        ]),
      ]
    : [];
};

const checkIsQueryForm = (query: YamlValue): boolean => {
  if (!YamlValue.checkIsMap(query)) {
    return false;
  }

  const grammars = query.get(RecordField.Grammars);
  const text = query.get(RecordField.Query);

  return (
    Fields.checkHasExactly(query, [
      RecordField.Grammars,
      RecordField.Query,
    ]) &&
    Array.isArray(grammars) &&
    grammars.length > 0 &&
    grammars.every((grammar) => typeof grammar === 'string' && grammar !== '') &&
    typeof text === 'string' &&
    text.trim() !== ''
  );
};

const checkTextForm = (
  subject: string,
  form: MarkerForm,
  pattern: YamlValue,
): readonly Finding[] =>
  typeof pattern === 'string'
    ? []
    : [
        createRecordFinding(FindingCode.WrongType, subject, [
          FindingReason.TextExpected,
          form,
        ]),
      ];

const checkRegexForm = (subject: string, pattern: YamlValue): readonly Finding[] => {
  const outside = typeof pattern === 'string' ? listOutsideCore(pattern) : [];

  return outside.length > 0
    ? [
        createRecordFinding(FindingCode.BadValue, subject, [
          FindingReason.RegexOutsideCore,
          MarkerForm.Regex,
          ...outside,
        ]),
      ]
    : checkTextForm(subject, MarkerForm.Regex, pattern);
};

const checkWrittenForm = (
  subject: string,
  form: MarkerForm,
  fields: Fields,
): readonly Finding[] => {
  const pattern = fields.get(form);

  switch (form) {
    case MarkerForm.Event:
      return checkTextForm(subject, form, pattern);
    case MarkerForm.Glob:
      return checkGlobForm(subject, pattern);
    case MarkerForm.Regex:
      return checkRegexForm(subject, pattern);
    case MarkerForm.TreeSitter:
      return checkIsQueryForm(pattern)
        ? []
        : [
            createRecordFinding(FindingCode.WrongType, subject, [
              FindingReason.QueryExpected,
              MarkerForm.TreeSitter,
            ]),
          ];
  }
};

const checkMarkerForm = (subject: string, fields: Fields): readonly Finding[] => {
  const written = Fields.findMarkerForm(fields);

  if (written !== undefined) {
    return checkWrittenForm(subject, written, fields);
  }

  const forms = Fields.listWrittenForms(fields);

  return [
    forms.length === 0
      ? createRecordFinding(FindingCode.MissingField, subject, MARKER_FORMS)
      : createRecordFinding(FindingCode.BadValue, subject, [
          FindingReason.FormsMany,
          ...forms,
        ]),
  ];
};

const listNotTexts = (raw: YamlValue): readonly number[] =>
  YamlValue.listItems(raw).flatMap((member, index) =>
    typeof member === 'string'
      ? []
      : [
          index + 1,
        ],
  );

const listFixtureFindings = (subject: string, fields: Fields): readonly Finding[] =>
  [
    RecordField.Pos,
    RecordField.Neg,
  ].flatMap((side) =>
    listNotTexts(fields.get(side)).map((index) =>
      createRecordFinding(FindingCode.WrongType, subject, [
        FindingReason.TextExpected,
        `${side}[${index}]`,
      ]),
    ),
  );

const readRequirements = (list: YamlValue): readonly (Requirement | undefined)[] =>
  YamlValue.listItems(list).map((member) =>
    typeof member === 'string' ? Requirement.read(member) : undefined,
  );

const listRequirementFindings = (
  subject: string,
  field: RecordField,
  requirements: readonly (object | undefined)[],
): readonly Finding[] =>
  requirements.flatMap((requirement, index) =>
    requirement === undefined
      ? [
          createRecordFinding(FindingCode.WrongType, subject, [
            FindingReason.BookPartExpected,
            `${field}[${index + 1}]`,
          ]),
        ]
      : [],
  );

const listRequiresFindings = (subject: string, fields: Fields): readonly Finding[] =>
  listRequirementFindings(
    subject,
    RecordField.Requires,
    readRequirements(fields.get(RecordField.Requires)),
  );

const checkAbout = (subject: string, fields: Fields): readonly Finding[] => {
  const about = fields.get(RecordField.About);

  return YamlValue.checkIsMap(about) &&
    !(
      Fields.checkHasExactly(about, [
        RecordField.Concept,
        RecordField.Role,
      ]) &&
      [
        ...about.values(),
      ].every((part) => typeof part === 'string')
    )
    ? [
        createRecordFinding(FindingCode.WrongType, subject, [
          FindingReason.AboutExpected,
          RecordField.About,
        ]),
      ]
    : [];
};

const listShapeExtras = (
  shape: RecordShape,
  subject: string,
  fields: Fields,
): readonly Finding[] => {
  switch (shape) {
    case RecordShape.Book:
      return listRequiresFindings(subject, fields);
    case RecordShape.Marker:
      return [
        ...checkMarkerForm(subject, fields),
        ...listFixtureFindings(subject, fields),
      ];
    case RecordShape.Rule:
      return checkAbout(subject, fields);
    case RecordShape.Chapter:
    case RecordShape.Concept:
    case RecordShape.Declaration:
    case RecordShape.FactType:
    case RecordShape.Parameter:
    case RecordShape.Vocabulary:
      return [];
  }
};

const checkShapeExtras = (
  shape: RecordShape,
  subject: string,
  fields: Fields,
): readonly Finding[] => [
  ...(checkIsMember(WITH_SHAPES, shape)
    ? listNotTexts(fields.get(RecordField.With)).map((index) =>
        createRecordFinding(FindingCode.WrongType, subject, [
          FindingReason.ChapterIdExpected,
          `${RecordField.With}[${index}]`,
        ]),
      )
    : []),
  ...listShapeExtras(shape, subject, fields),
];

const getFieldSets = (
  shape: RecordShape,
  fields: Fields,
): {
  readonly optional: ReadonlySet<FieldName>;
  readonly required: readonly FieldName[];
} => {
  if (shape !== RecordShape.Marker) {
    return {
      optional:
        shape === RecordShape.Declaration ? new Set(DECLARATION_OPTIONAL_FIELDS) : new Set(),
      required: fieldsOfShape[shape],
    };
  }

  const form = Fields.findMarkerForm(fields);
  const optional: readonly FieldName[] = [
    RecordField.With,
    ...MARKER_FORMS,
  ];

  return form === undefined
    ? {
        optional: new Set([
          ...optional,
          RecordField.Pos,
          RecordField.Neg,
          RecordField.Host,
        ]),
        required: fieldsOfShape[shape],
      }
    : {
        optional: new Set(optional),
        required: [
          ...fieldsOfShape[shape],
          ...fieldsOfForm[form],
        ],
      };
};

interface CheckedRecord {
  readonly enums?: ReadonlyMap<RecordField, ReadonlySet<string>>;
  readonly fields: Fields;
  readonly subject: string;
}

const checkFields = (shape: RecordShape, record: CheckedRecord): readonly Finding[] => {
  const { fields, subject } = record;
  const { optional, required } = getFieldSets(shape, fields);
  const presentFields = [
    ...required,
    ...sortWords(
      [
        ...optional,
      ].filter((field) => fields.has(field)),
    ),
  ];
  const valueFindings = presentFields.flatMap((field) => {
    if (!fields.has(field)) {
      return [
        createRecordFinding(FindingCode.MissingField, subject, [
          field,
        ]),
      ];
    }

    return (checkIsMember(MARKER_FORMS, field) ? [] : checkFieldValue(shape, field, record)).map(
      (problem) => createRecordFinding(problem.code, subject, problem.detail),
    );
  });
  const known: ReadonlySet<string> = new Set([
    ...required,
    ...optional,
  ]);
  const extraFindings = [
    ...fields.keys(),
  ]
    .filter((field) => !(known.has(field) || field.startsWith(IGNORED_FIELD_MARK)))
    .map((field) =>
      createRecordFinding(FindingCode.ExtraField, subject, [
        field,
      ]),
    );

  return [
    ...valueFindings,
    ...extraFindings,
    ...checkShapeExtras(shape, subject, fields),
  ];
};

export { checkFields, listRequirementFindings };
