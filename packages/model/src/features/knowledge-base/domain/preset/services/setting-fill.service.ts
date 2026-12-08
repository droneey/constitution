import { BookValues } from '../../contents/value-objects';
import {
  MarkNamespace,
  markerMark,
  parameterMark,
  referenceItem,
  writeMark,
  writeMarkOpening,
  YamlValue,
} from '../../document/value-objects';
import type { Value } from '../../parameter/value-objects';
import { ValueKind } from '../../parameter/value-objects';
import { translateGlob } from '../../place/services';
import { requireGroup } from '../../shared/utils';
import {
  excludeVariable,
  memberNameVariable,
  membersVariable,
  PRESETS_FOLDER,
  PresetTag,
  presetsVariable,
  readRegexText,
  readSplitItem,
  SpliceForm,
} from '../value-objects';

interface SettingFill {
  readonly exclude: readonly string[];
  readonly findValue: (parameter: string) => Value | undefined;
  readonly members: readonly string[];
  readonly programPath: string;
  readonly splice: (concept: string, form: SpliceForm) => readonly string[] | undefined;
  readonly translate: (place: YamlValue) => string | undefined;
}

const pathVariable = writeMark(MarkNamespace.Constitution, 'path');

const wholeParameter = new RegExp(`^${parameterMark.source}$`);

const listMarkIds = (text: string, mark: RegExp): ReadonlySet<string> =>
  new Set(text.matchAll(mark).map((match) => requireGroup(match, 'id')));

const writeTyped = (inForce: Value): YamlValue => {
  switch (inForce.kind) {
    case ValueKind.List:
      return inForce.items;
    case ValueKind.Number:
      return inForce.number;
    case ValueKind.Text:
      return inForce.text;
  }
};

const fillSettingText = (text: string, fill: SettingFill): string | undefined => {
  let filled = text
    .replaceAll(presetsVariable, PRESETS_FOLDER)
    .replaceAll(pathVariable, fill.programPath);

  for (const parameter of listMarkIds(text, parameterMark)) {
    const written = BookValues.writePatternValue(fill.findValue(parameter), false);

    if (written === undefined) {
      return;
    }

    filled = filled.replaceAll(writeMark(MarkNamespace.Parameter, parameter), () => written);
  }

  return filled;
};

// Why: a member's folder named as one word, as a volume's name or a file's is, its slashes and `@` written `-`.
const writeMemberName = (member: string): string => member.replaceAll(/[^A-Za-z0-9_.-]+/g, '-');

// Why: a text that splices a place or a unit list (its members, its `exclude`) is one text for each glob or member, and
// none of them is written where the place cannot be written exactly in that form or a parameter it reads is unset.
const fillTexts = (
  text: string,
  form: SpliceForm,
  fill: SettingFill,
): readonly string[] | undefined => {
  let texts: readonly string[] = [
    text,
  ];

  for (const concept of listMarkIds(text, markerMark)) {
    const globs = fill.splice(concept, form);
    const mark = writeMark(MarkNamespace.Marker, concept);

    if (globs === undefined) {
      return;
    }

    texts = texts.flatMap((each) => globs.map((glob) => each.replaceAll(mark, glob)));
  }

  texts = texts.flatMap((each) =>
    each.includes(membersVariable) || each.includes(memberNameVariable)
      ? fill.members.map((member) =>
          each
            .replaceAll(membersVariable, member)
            .replaceAll(memberNameVariable, writeMemberName(member)),
        )
      : [
          each,
        ],
  );
  texts = texts.flatMap((each) =>
    each.includes(excludeVariable)
      ? fill.exclude.map((glob) => each.replaceAll(excludeVariable, glob))
      : [
          each,
        ],
  );

  const filled = texts.map((each) => fillSettingText(each, fill));

  return filled.every((each): each is string => each !== undefined) ? filled : undefined;
};

// Why: a list item fits a list parameter as one item for each of its values, as it fits a place as one for each glob, so
// an empty list gives no item; any other value is left for the text's filling.
const spliceListReads = (text: string, fill: SettingFill): readonly string[] => {
  let texts: readonly string[] = [
    text,
  ];

  for (const parameter of listMarkIds(text, parameterMark)) {
    const inForce = fill.findValue(parameter);
    const mark = writeMark(MarkNamespace.Parameter, parameter);

    if (inForce?.kind === ValueKind.List) {
      texts = texts.flatMap((each) =>
        inForce.items.map((listed) => each.replaceAll(mark, () => listed)),
      );
    }
  }

  return texts;
};

const readTextForm = (text: string): SpliceForm => {
  const found = referenceItem.exec(text);

  return found !== null && requireGroup(found, 'negated') === '!'
    ? SpliceForm.Negated
    : SpliceForm.Plain;
};

const readWholeParameter = (text: string): string | undefined => {
  const found = wholeParameter.exec(text);

  return found === null ? undefined : requireGroup(found, 'id');
};

const fillItem = (member: YamlValue, fill: SettingFill): readonly YamlValue[] => {
  if (typeof member !== 'string') {
    return fillSetting(member, fill);
  }

  const split = readSplitItem(member);

  if (split !== undefined) {
    const filled = (fill.splice(split.concept, split.form) ?? []).map((glob) =>
      fillSettingText(glob, fill),
    );

    return filled.every((each): each is string => each !== undefined) ? filled : [];
  }

  const parameter = readWholeParameter(member);

  if (parameter === undefined) {
    return spliceListReads(member, fill).flatMap(
      (text) => fillTexts(text, readTextForm(text), fill) ?? [],
    );
  }

  const inForce = fill.findValue(parameter);

  if (inForce === undefined) {
    return [];
  }

  return inForce.kind === ValueKind.List
    ? inForce.items
    : [
        writeTyped(inForce),
      ];
};

function fillSetting(raw: YamlValue, fill: SettingFill): readonly YamlValue[] {
  const tagged = YamlValue.readAsTagged(raw);

  if (tagged?.tag === PresetTag.Regex && tagged.value === excludeVariable) {
    return fill.exclude.map(translateGlob);
  }

  if (tagged?.tag === PresetTag.Regex) {
    const text = readRegexText(tagged.value);
    const regex = text === undefined ? fill.translate(tagged.value) : fillSettingText(text, fill);

    return regex === undefined
      ? []
      : [
          regex,
        ];
  }

  if (Array.isArray(raw)) {
    return [
      raw.flatMap((member: YamlValue) => fillItem(member, fill)),
    ];
  }

  if (YamlValue.checkIsMap(raw)) {
    return [
      new Map(
        raw.entries().flatMap(([key, setting]) =>
          fillSetting(setting, fill).flatMap((filled) =>
            (fillTexts(key, SpliceForm.Key, fill) ?? []).map(
              (name) =>
                [
                  name,
                  filled,
                ] as const,
            ),
          ),
        ),
      ),
    ];
  }

  if (typeof raw !== 'string') {
    return [
      raw,
    ];
  }

  const parameter = readWholeParameter(raw);

  if (parameter !== undefined) {
    const inForce = fill.findValue(parameter);

    return inForce === undefined
      ? []
      : [
          writeTyped(inForce),
        ];
  }

  const text = raw.includes(writeMarkOpening(MarkNamespace.Marker))
    ? fillTexts(raw, readTextForm(raw), fill)
    : fillSettingText(raw, fill);

  return text === undefined
    ? []
    : [
        text,
      ];
}

export type { SettingFill };
export { fillSetting, fillSettingText };
