import type { YamlMap } from '../../document/value-objects';
import {
  checkHoldsMark,
  createRecordFinding,
  variableMark,
  writeVariable,
  YamlValue,
} from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { FindingCode, FindingReason } from '../../finding/value-objects';
import { compareCodePoints } from '../../shared/utils';
import {
  checkIsFormatTag,
  checkIsPresetTag,
  getFilePath,
  KEY_TAG,
  modelNamespaces,
  PresetTag,
  presetsVariable,
  readFileFormat,
  retiredTags,
} from '../value-objects';
import { badValue, checkText, TextPlace } from './preset-text-check.service';

interface EntryAt {
  readonly holdsWhole: boolean;
  readonly isBase: boolean;
  readonly presetFile: string;
  readonly reader: string;
  readonly shown: string;
  readonly subject: string;
}

interface Checked {
  readonly copied: readonly string[];
  readonly findings: readonly Finding[];
}

const checkedOf = (findings: readonly Finding[]): Checked => ({
  copied: [],
  findings,
});

const joinChecked = (checks: readonly Checked[]): Checked => ({
  copied: checks.flatMap((each) => each.copied),
  findings: checks.flatMap((each) => each.findings),
});

const resolveCopy = (presetFile: string, target: string): string | undefined => {
  const parts: string[] = presetFile.split('/').slice(0, -1);

  for (const part of target.trim().split('/')) {
    if (part === '..') {
      if (parts.pop() === undefined) {
        return;
      }
    } else if (part !== '.' && part !== '') {
      parts.push(part);
    }
  }

  return parts.join('/');
};

const checkCopy = (
  at: EntryAt,
  copy: {
    readonly depth: number;
    readonly texts: ReadonlyMap<string, string>;
    readonly value: YamlValue;
  },
): Checked => {
  const { subject } = at;
  const path = copy.value;

  if (copy.depth > 0) {
    return checkedOf([
      badValue(subject, [
        FindingReason.CopyNotWhole,
      ]),
    ]);
  }

  if (typeof path !== 'string' || path.trim() === '') {
    return checkedOf([
      createRecordFinding(FindingCode.WrongType, subject, [
        FindingReason.CopyPathExpected,
      ]),
    ]);
  }

  if (checkHoldsMark(path)) {
    return checkedOf([
      badValue(subject, [
        FindingReason.CopyPathReadsVariable,
        path.trim(),
      ]),
    ]);
  }

  const target = resolveCopy(at.presetFile, path);
  const copied = [
    ...copy.texts,
  ].find(([kept]) => kept === target);

  if (copied === undefined) {
    return checkedOf([
      badValue(subject, [
        FindingReason.CopyTargetMissing,
        path.trim(),
      ]),
    ]);
  }

  const [file, text] = copied;

  return {
    copied: [
      file,
    ],
    findings: [
      ...new Set(
        [
          ...text.matchAll(variableMark),
        ].flatMap((match) => {
          // Stryker disable next-line StringLiteral: a match of variableMark always holds its name and namespace groups
          const { name = '', namespace = '' } = match.groups ?? {};

          return modelNamespaces.has(namespace)
            ? [
                `${namespace}.${name}`,
              ]
            : [];
        }),
      ),
    ]
      .sort(compareCodePoints)
      .map((read) =>
        createRecordFinding(FindingCode.CopyReadsRecord, subject, [
          path.trim(),
          writeVariable(read),
        ]),
      ),
  };
};

const checkTag = (
  at: EntryAt,
  node: {
    readonly depth: number;
    readonly fileKey: string;
    readonly raw: YamlValue;
    readonly texts: ReadonlyMap<string, string>;
  },
): Checked => {
  const tagged = YamlValue.asTagged(node.raw);
  const { subject } = at;

  if (tagged === undefined) {
    return checkedOf([]);
  }

  const { tag } = tagged;

  // Why: a retired tag is no preset tag, so it is found as an unknown one is, by its own reason.
  if (!checkIsPresetTag(tag)) {
    return checkedOf([
      badValue(subject, [
        retiredTags.get(tag) ?? FindingReason.TagUnknown,
        tag,
      ]),
    ]);
  }

  if (checkIsFormatTag(tag) && node.depth > 0) {
    return checkedOf([
      badValue(subject, [
        FindingReason.FormatTagNotWhole,
        tag,
      ]),
    ]);
  }

  if (tag === PresetTag.Copy) {
    return checkCopy(at, {
      depth: node.depth,
      texts: node.texts,
      value: tagged.value,
    });
  }

  return checkedOf(
    tag === PresetTag.Default
      ? [
          ...(getFilePath(node.fileKey).startsWith(presetsVariable)
            ? [
                badValue(subject, [
                  FindingReason.DefaultUnderPresets,
                ]),
              ]
            : []),
          ...(at.holdsWhole
            ? [
                badValue(subject, [
                  FindingReason.DefaultWithWhole,
                ]),
              ]
            : []),
        ]
      : [],
  );
};

const checkValue = (
  at: EntryAt,
  node: {
    readonly depth: number;
    readonly fileKey: string;
    readonly isItem: boolean;
    readonly raw: YamlValue;
    readonly texts: ReadonlyMap<string, string>;
  },
): Checked => {
  const tagged = YamlValue.asTagged(node.raw);
  const built = YamlValue.untag(node.raw);
  const inner = {
    ...node,
    depth: node.depth + 1,
    isItem: false,
  };
  const tag = checkTag(at, node);

  if (tagged?.tag === PresetTag.Regex) {
    return tag;
  }

  if (Array.isArray(built)) {
    return joinChecked([
      tag,
      ...built.map((member) =>
        checkValue(at, {
          ...inner,
          isItem: true,
          raw: member,
        }),
      ),
    ]);
  }

  if (YamlValue.checkIsMap(built)) {
    return joinChecked([
      tag,
      ...[
        ...built,
      ].flatMap(([key, setting]) => [
        checkedOf(checkText(at.subject, key, TextPlace.Key)),
        checkValue(at, {
          ...inner,
          raw: setting,
        }),
      ]),
    ]);
  }

  return typeof built === 'string'
    ? joinChecked([
        tag,
        checkedOf(checkText(at.subject, built, node.isItem ? TextPlace.Item : TextPlace.Value)),
      ])
    : tag;
};

const checkFormat = (subject: string, key: string, raw: YamlValue): readonly Finding[] =>
  readFileFormat(key, raw) === undefined
    ? [
        createRecordFinding(FindingCode.FormatUnknown, subject, [
          key,
          YamlValue.getKind(YamlValue.untag(raw)),
        ]),
      ]
    : [];

interface EntryFiles {
  readonly raw: YamlMap;
  readonly texts: ReadonlyMap<string, string>;
}

const checkFiles = (at: EntryAt, files: EntryFiles): Checked =>
  joinChecked(
    [
      ...files.raw,
    ].flatMap(([fileKey, setting]) => [
      checkedOf([
        ...checkText(at.subject, fileKey, TextPlace.File),
        ...checkFormat(
          at.isBase ? at.shown : at.subject,
          getFilePath(fileKey).replace(KEY_TAG, ''),
          setting,
        ),
      ]),
      checkValue(at, {
        depth: 0,
        fileKey,
        isItem: false,
        raw: setting,
        texts: files.texts,
      }),
    ]),
  );

export { checkFiles, resolveCopy };
