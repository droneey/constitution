import {
  createRecordFinding,
  MarkNamespace,
  variableMark,
  writeVariable,
} from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { FindingCode, FindingReason, SHOWN_LENGTH } from '../../finding/value-objects';
import {
  GUARD,
  GuardReplacement,
  generatorValues,
  goneValues,
  KEY_TAG,
  membersVariable,
  modelNamespaces,
  retiredTags,
  SLOT_KEY,
  unitStart,
} from '../value-objects';

const badValue = (subject: string, detail: readonly string[]): Finding =>
  createRecordFinding(FindingCode.BadValue, subject, detail);

const guardReasons: Readonly<Record<GuardReplacement['kind'], FindingReason>> = {
  [GuardReplacement.kinds.Folders]: FindingReason.GuardFolders,
  [GuardReplacement.kinds.Leaf]: FindingReason.GuardLeaf,
  [GuardReplacement.kinds.Members]: FindingReason.GuardMembers,
  [GuardReplacement.kinds.Top]: FindingReason.GuardTop,
  [GuardReplacement.kinds.With]: FindingReason.GuardWith,
};

const checkFileKey = (subject: string, text: string): readonly Finding[] => {
  const findings: Finding[] = [];

  if (GUARD.test(text)) {
    const replacement = GuardReplacement.read(text);

    findings.push(
      badValue(subject, [
        guardReasons[replacement.kind],
        text.trim(),
        replacement.path,
      ]),
    );
  } else if (text.includes('?')) {
    findings.push(
      badValue(subject, [
        FindingReason.QuestionMarkInFileKey,
        text,
      ]),
    );
  }

  const key = text.replace(GUARD, '');
  const [start, ...others] = key.matchAll(unitStart);

  if (others.length > 0) {
    findings.push(
      badValue(subject, [
        FindingReason.UnitStartTwice,
        key,
      ]),
    );
  } else if (start !== undefined) {
    const rest = key.slice(start.index + start[0].length);

    if (start.index > 0 || !rest.startsWith('/') || rest.slice(1).trim() === '') {
      findings.push(
        badValue(subject, [
          FindingReason.UnitStartNotFirst,
          key,
          start[0],
        ]),
      );
    }
  }

  return findings;
};

enum TextPlace {
  File = 'file',
  Item = 'item',
  Key = 'key',
  Value = 'value',
}

const membersReasons: Readonly<Record<Exclude<TextPlace, TextPlace.Item>, FindingReason>> = {
  [TextPlace.File]: FindingReason.MembersInFileKey,
  [TextPlace.Key]: FindingReason.MembersInSettingKey,
  [TextPlace.Value]: FindingReason.MembersInScalar,
};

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
      findings: checkFileKey(subject, text),
      text: text.replace(GUARD, ''),
    };
  }

  return where === TextPlace.Key && GUARD.test(text)
    ? {
        findings: [
          badValue(subject, [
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

const checkUnitValues = (subject: string, text: string, where: TextPlace): readonly Finding[] => {
  const shown = text.slice(0, SHOWN_LENGTH);
  const members = text.split(membersVariable).length - 1;

  return [
    ...(where !== TextPlace.File && new RegExp(unitStart.source).test(text)
      ? [
          badValue(subject, [
            FindingReason.UnitStartOutsideFileKey,
            shown,
          ]),
        ]
      : []),
    ...(members > 0 && where !== TextPlace.Item
      ? [
          badValue(subject, [
            membersReasons[where],
            shown,
          ]),
        ]
      : []),
    ...(members > 1 && where === TextPlace.Item
      ? [
          badValue(subject, [
            FindingReason.MembersTwice,
            shown,
          ]),
        ]
      : []),
  ];
};

const readKeyTag = (
  subject: string,
  text: string,
): {
  readonly findings: readonly Finding[];
  readonly text: string;
} => {
  const tag = KEY_TAG.exec(text);
  const key = tag === null ? text : text.slice(0, tag.index);
  // Stryker disable next-line OptionalChaining,StringLiteral: a match of KEY_TAG always holds its tag group
  const name = tag?.groups?.tag ?? '';

  return {
    findings: [
      ...(tag === null
        ? []
        : [
            badValue(subject, [
              retiredTags.get(name) ?? FindingReason.TagUnknownOnKey,
              name,
            ]),
          ]),
      ...(SLOT_KEY.test(key)
        ? [
            badValue(subject, [
              FindingReason.SlotGone,
            ]),
          ]
        : []),
    ],
    text: key,
  };
};

const checkVariables = (subject: string, text: string): readonly Finding[] =>
  [
    ...text.matchAll(variableMark),
  ].flatMap((match) => {
    // Stryker disable next-line StringLiteral: a match of variableMark always holds its name and namespace groups
    const { name = '', namespace = '' } = match.groups ?? {};
    const isModel = modelNamespaces.has(namespace) || goneValues.has(namespace);
    const isRead =
      namespace === MarkNamespace.Parameter ||
      namespace === MarkNamespace.Marker ||
      (generatorValues.get(namespace)?.has(name) ?? false);

    return isModel && !isRead
      ? [
          badValue(subject, [
            goneValues.get(`${namespace}.${name}`) ??
              goneValues.get(namespace) ??
              FindingReason.NotGeneratorValue,
            writeVariable(`${namespace}.${name}`),
          ]),
        ]
      : [];
  });

const checkText = (subject: string, given: string, where: TextPlace): readonly Finding[] => {
  const guarded = readGuarded(subject, {
    text: given,
    where,
  });
  const keyed =
    where === TextPlace.File || where === TextPlace.Key
      ? readKeyTag(subject, guarded.text)
      : {
          findings: [],
          text: guarded.text,
        };

  return [
    ...guarded.findings,
    ...checkUnitValues(subject, guarded.text, where),
    ...keyed.findings,
    ...checkVariables(subject, keyed.text),
  ];
};

export { badValue, checkText, TextPlace };
