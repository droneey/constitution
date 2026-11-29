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
import {
  membersVariable,
  PRESETS_FOLDER,
  PresetTag,
  presetsVariable,
  SpliceForm,
} from '../value-objects';

/**
 * What a unit gives an entry's settings: the folders of the units it holds, from its own; the program's path; the
 * value in force of a parameter, none where none or several are; a concept's place as globs, none where no list writes
 * it exactly in that form; and a `!regex` place's one translation.
 */
interface SettingFill {
  readonly findValue: (parameter: string) => Value | undefined;
  readonly members: readonly string[];
  readonly programPath: string;
  readonly splice: (concept: string, form: SpliceForm) => readonly string[] | undefined;
  readonly translate: (place: YamlValue) => string | undefined;
}

const pathVariable = writeMark(MarkNamespace.Constitution, 'path');

const wholeParameter = new RegExp(`^${parameterMark.source}$`);

const listMarkIds = (text: string, mark: RegExp): ReadonlySet<string> =>
  new Set(
    Array.from(
      text.matchAll(mark),
      // Stryker disable next-line OptionalChaining,StringLiteral: the pattern always sets its group id
      (match) => match.groups?.id ?? '',
    ),
  );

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

/**
 * Fills a text for a unit: its generator values, and each parameter's value as a marker's pattern writes it, a list
 * as its items' alternation; none where one is unset.
 */
const fillText = (text: string, fill: SettingFill): string | undefined => {
  let filled = text
    .replaceAll(presetsVariable, PRESETS_FOLDER)
    .replaceAll(pathVariable, fill.programPath);

  for (const parameter of listMarkIds(text, parameterMark)) {
    const written = BookValues.writePatternValue(fill.findValue(parameter), false);

    if (written === undefined) {
      return;
    }

    filled = filled.replaceAll(writeMark(MarkNamespace.Parameter, parameter), written);
  }

  return filled;
};

// Why: a text that splices a place or the unit's members is one text for each glob or member, and none of them is
// written where the place cannot be written exactly in that form or a parameter it reads is unset.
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

  const filled = texts
    .flatMap((each) =>
      each.includes(membersVariable)
        ? fill.members.map((member) => each.replaceAll(membersVariable, member))
        : [
            each,
          ],
    )
    .map((each) => fillText(each, fill));

  return filled.every((each): each is string => each !== undefined) ? filled : undefined;
};

const readTextForm = (text: string): SpliceForm =>
  // Stryker disable next-line OptionalChaining: the pattern always sets its group negated
  referenceItem.exec(text)?.groups?.negated === '!' ? SpliceForm.Negated : SpliceForm.Plain;

const readWholeParameter = (text: string): string | undefined =>
  // Stryker disable next-line OptionalChaining: the pattern always sets its group id
  wholeParameter.exec(text)?.groups?.id;

/**
 * Fills a list item for a unit: a whole `${parameter.x}` gives its value, a list's items one each; a place or the
 * unit's members give one item each, with the item's text around them; none where its value is unset.
 */
const fillItem = (member: YamlValue, fill: SettingFill): readonly YamlValue[] => {
  if (typeof member !== 'string') {
    return fillSetting(member, fill);
  }

  const parameter = readWholeParameter(member);

  if (parameter === undefined) {
    return fillTexts(member, readTextForm(member), fill) ?? [];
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

/**
 * Fills a setting for a unit: its parameters, places, members and generator values written in, `!regex` translated
 * and `!default` kept as its tag; none where a value it reads is unset or a place cannot be written exactly.
 */
function fillSetting(raw: YamlValue, fill: SettingFill): readonly YamlValue[] {
  const tagged = YamlValue.asTagged(raw);

  if (tagged?.tag === PresetTag.Regex) {
    const regex = fill.translate(tagged.value);

    return regex === undefined
      ? []
      : [
          regex,
        ];
  }

  if (tagged !== undefined) {
    return fillSetting(tagged.value, fill).map((filled) => ({
      tag: tagged.tag,
      value: filled,
    }));
  }

  if (Array.isArray(raw)) {
    return [
      raw.flatMap((member: YamlValue) => fillItem(member, fill)),
    ];
  }

  if (YamlValue.checkIsMap(raw)) {
    return [
      new Map(
        [
          ...raw,
        ].flatMap(([key, setting]) =>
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
    : fillText(raw, fill);

  return text === undefined
    ? []
    : [
        text,
      ];
}

export type { SettingFill };
export { fillSetting, fillText };
