import {
  createRecordFinding,
  MarkNamespace,
  splitVariable,
  variableMark,
  writeVariable,
} from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { FindingCode, FindingReason, SHOWN_UTF16_UNITS } from '../../finding/value-objects';
import { requireGroup } from '../../shared/utils';
import {
  GUARD,
  GuardReplacement,
  generatorValues,
  goneValues,
  KEY_TAG,
  modelNamespaces,
  retiredTags,
  SLOT_KEY,
  UNIT_LISTS,
  unitStart,
} from '../value-objects';

const createBadValueFinding = (subject: string, detail: readonly string[]): Finding =>
  createRecordFinding(FindingCode.BadValue, subject, detail);

const guardReasons = {
  [GuardReplacement.kinds.Folders]: FindingReason.GuardFolders,
  [GuardReplacement.kinds.Leaf]: FindingReason.GuardLeaf,
  [GuardReplacement.kinds.Members]: FindingReason.GuardMembers,
  [GuardReplacement.kinds.Top]: FindingReason.GuardTop,
  [GuardReplacement.kinds.With]: FindingReason.GuardWith,
} satisfies Readonly<Record<GuardReplacement['kind'], FindingReason>>;

const checkFileKey = ({ subject, text }: Omit<TextCheck, 'where'>): readonly Finding[] => {
  const findings: Finding[] = [];

  if (GUARD.test(text)) {
    const replacement = GuardReplacement.read(text);

    findings.push(
      createBadValueFinding(subject, [
        guardReasons[replacement.kind],
        text.trim(),
        replacement.path,
      ]),
    );
  } else if (text.includes('?')) {
    findings.push(
      createBadValueFinding(subject, [
        FindingReason.QuestionMarkInFileKey,
        text,
      ]),
    );
  }

  const key = text.replace(GUARD, '');
  const [start, ...others] = key.matchAll(unitStart);

  if (others.length > 0) {
    findings.push(
      createBadValueFinding(subject, [
        FindingReason.UnitStartTwice,
        key,
      ]),
    );
  } else if (start !== undefined) {
    const rest = key.slice(start.index + start[0].length);

    if (start.index > 0 || !rest.startsWith('/') || rest.slice(1).trim() === '') {
      findings.push(
        createBadValueFinding(subject, [
          FindingReason.UnitStartNotFirst,
          key,
          start[0],
        ]),
      );
    }
  }

  return findings;
};

interface TextCheck {
  readonly subject: string;
  readonly text: string;
  readonly where: TextPlace;
}

enum TextPlace {
  File = 'file',
  Item = 'item',
  Key = 'key',
  Value = 'value',
}

const unitListReasons = {
  [TextPlace.File]: FindingReason.UnitListInFileKey,
  [TextPlace.Key]: FindingReason.UnitListInSettingKey,
  [TextPlace.Value]: FindingReason.UnitListInScalar,
} satisfies Readonly<Record<Exclude<TextPlace, TextPlace.Item>, FindingReason>>;

const readGuarded = (
  subject: string,
  given: {
    readonly text: string;
    readonly where: TextPlace;
  },
): {
  readonly findings: readonly Finding[];
  readonly text: string;
} => {
  const { text, where } = given;

  if (where === TextPlace.File) {
    return {
      findings: checkFileKey({
        subject,
        text,
      }),
      text: text.replace(GUARD, ''),
    };
  }

  return where === TextPlace.Key && GUARD.test(text)
    ? {
        findings: [
          createBadValueFinding(subject, [
            FindingReason.GuardInKey,
            text.trim(),
          ]),
        ],
        text: text.replace(GUARD, ''),
      }
    : {
        findings: [],
        text,
      };
};

const checkUnitValues = ({ subject, text, where }: TextCheck): readonly Finding[] => {
  const shown = text.slice(0, SHOWN_UTF16_UNITS);

  return [
    ...(where !== TextPlace.File && new RegExp(unitStart.source).test(text)
      ? [
          createBadValueFinding(subject, [
            FindingReason.UnitStartOutsideFileKey,
            shown,
          ]),
        ]
      : []),
    ...UNIT_LISTS.flatMap((variable) => {
      const count = text.split(variable).length - 1;

      if (where !== TextPlace.Item) {
        return count > 0
          ? [
              createBadValueFinding(subject, [
                unitListReasons[where],
                shown,
                variable,
              ]),
            ]
          : [];
      }

      return count > 1
        ? [
            createBadValueFinding(subject, [
              FindingReason.UnitListTwice,
              shown,
              variable,
            ]),
          ]
        : [];
    }),
  ];
};

const readKeyTag = ({
  subject,
  text,
}: Omit<TextCheck, 'where'>): {
  readonly findings: readonly Finding[];
  readonly text: string;
} => {
  const tag = KEY_TAG.exec(text);
  const key = tag === null ? text : text.slice(0, tag.index);

  return {
    findings: [
      ...(tag === null
        ? []
        : [
            createBadValueFinding(subject, [
              retiredTags.get(requireGroup(tag, 'tag')) ?? FindingReason.TagUnknownOnKey,
              requireGroup(tag, 'tag'),
            ]),
          ]),
      ...(SLOT_KEY.test(key)
        ? [
            createBadValueFinding(subject, [
              FindingReason.SlotGone,
            ]),
          ]
        : []),
    ],
    text: key,
  };
};

// Why: a part of a place gives one item for each of its globs,
// so it stands only as a whole list item; a marker's name with a dot names a part,
// and no other part exists.
const checkPart = (
  subject: string,
  given: {
    readonly name: string;
    readonly text: string;
    readonly where: TextPlace;
  },
): readonly Finding[] => {
  const { name, text, where } = given;
  const variable = writeVariable(`${MarkNamespace.Marker}.${name}`);

  if (!name.includes('.')) {
    return [];
  }

  if (!splitVariable.test(name)) {
    return [
      createBadValueFinding(subject, [
        FindingReason.SplitPartUnknown,
        variable,
      ]),
    ];
  }

  return where === TextPlace.Item && text === variable
    ? []
    : [
        createBadValueFinding(subject, [
          FindingReason.SplitNotWhole,
          text,
        ]),
      ];
};

const checkVariables = ({ subject, text, where }: TextCheck): readonly Finding[] =>
  [
    ...text.matchAll(variableMark),
  ].flatMap((match) => {
    const name = requireGroup(match, 'name');
    const namespace = requireGroup(match, 'namespace');

    if (namespace === MarkNamespace.Marker) {
      return checkPart(subject, {
        name,
        text,
        where,
      });
    }

    const isModel = modelNamespaces.has(namespace) || goneValues.has(namespace);
    const isRead =
      namespace === MarkNamespace.Parameter || (generatorValues.get(namespace)?.has(name) ?? false);

    return isModel && !isRead
      ? [
          createBadValueFinding(subject, [
            goneValues.get(`${namespace}.${name}`) ??
              goneValues.get(namespace) ??
              FindingReason.NotGeneratorValue,
            writeVariable(`${namespace}.${name}`),
          ]),
        ]
      : [];
  });

const checkPresetText = ({ subject, text: given, where }: TextCheck): readonly Finding[] => {
  const guarded = readGuarded(subject, {
    text: given,
    where,
  });
  const keyed =
    where === TextPlace.File || where === TextPlace.Key
      ? readKeyTag({
          subject,
          text: guarded.text,
        })
      : {
          findings: [],
          text: guarded.text,
        };

  return [
    ...guarded.findings,
    ...checkUnitValues({
      subject,
      text: guarded.text,
      where,
    }),
    ...keyed.findings,
    ...checkVariables({
      subject,
      text: keyed.text,
      where,
    }),
  ];
};

export { checkPresetText, createBadValueFinding, TextPlace };
