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
import { compareCodePoints, requireGroup } from '../../shared/utils';
import {
  checkIsFormatTag,
  checkIsPresetTag,
  excludeVariable,
  getFilePath,
  KEY_TAG,
  modelNamespaces,
  PresetTag,
  readFileFormat,
  readRegexText,
  retiredTags,
} from '../value-objects';
import { checkPresetText, createBadValueFinding, TextPlace } from './preset-text-check.service';

interface EntryAt {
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

const createChecked = (findings: readonly Finding[]): Checked => ({
  copied: [],
  findings,
});

const joinChecked = (checks: readonly Checked[]): Checked => ({
  copied: checks.flatMap((each) => each.copied),
  findings: checks.flatMap((each) => each.findings),
});

interface CopyTarget {
  readonly presetFile: string;
  readonly target: string;
}

const resolveCopy = ({ presetFile, target }: CopyTarget): string | undefined => {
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
    return createChecked([
      createBadValueFinding(subject, [
        FindingReason.CopyNotWhole,
      ]),
    ]);
  }

  if (typeof path !== 'string' || path.trim() === '') {
    return createChecked([
      createRecordFinding(FindingCode.WrongType, subject, [
        FindingReason.CopyPathExpected,
      ]),
    ]);
  }

  if (checkHoldsMark(path)) {
    return createChecked([
      createBadValueFinding(subject, [
        FindingReason.CopyPathReadsVariable,
        path.trim(),
      ]),
    ]);
  }

  const target = resolveCopy({
    presetFile: at.presetFile,
    target: path,
  });
  const copied = [
    ...copy.texts,
  ].find(([kept]) => kept === target);

  if (copied === undefined) {
    return createChecked([
      createBadValueFinding(subject, [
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
          const name = requireGroup(match, 'name');
          const namespace = requireGroup(match, 'namespace');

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
    readonly raw: YamlValue;
    readonly texts: ReadonlyMap<string, string>;
  },
): Checked => {
  const tagged = YamlValue.readAsTagged(node.raw);
  const { subject } = at;

  if (tagged === undefined) {
    return createChecked([]);
  }

  const { tag } = tagged;

  if (!checkIsPresetTag(tag)) {
    return createChecked([
      createBadValueFinding(subject, [
        retiredTags.get(tag) ?? FindingReason.TagUnknown,
        tag,
      ]),
    ]);
  }

  if (checkIsFormatTag(tag) && node.depth > 0) {
    return createChecked([
      createBadValueFinding(subject, [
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

  return createChecked([]);
};

const checkValue = (
  at: EntryAt,
  node: {
    readonly depth: number;
    readonly isItem: boolean;
    readonly raw: YamlValue;
    readonly texts: ReadonlyMap<string, string>;
  },
): Checked => {
  const tagged = YamlValue.readAsTagged(node.raw);
  const built = YamlValue.untag(node.raw);
  const inner = {
    ...node,
    depth: node.depth + 1,
    isItem: false,
  };
  const tag = checkTag(at, node);

  // Why: `!regex '${unit.exclude}'` gives one regex for each glob, so it stands only as a whole list item; a regex text
  // is checked as any other value is.
  if (tagged?.tag === PresetTag.Regex) {
    const text =
      tagged.value === excludeVariable && !node.isItem
        ? excludeVariable
        : readRegexText(tagged.value);

    return text === undefined
      ? tag
      : joinChecked([
          tag,
          createChecked(
            checkPresetText({
              subject: at.subject,
              text,
              where: TextPlace.Value,
            }),
          ),
        ]);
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
        createChecked(
          checkPresetText({
            subject: at.subject,
            text: key,
            where: TextPlace.Key,
          }),
        ),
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
        createChecked(
          checkPresetText({
            subject: at.subject,
            text: built,
            where: node.isItem ? TextPlace.Item : TextPlace.Value,
          }),
        ),
      ])
    : tag;
};

const checkFormat = ({
  key,
  raw,
  subject,
}: {
  readonly key: string;
  readonly raw: YamlValue;
  readonly subject: string;
}): readonly Finding[] =>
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

const checkEntryFiles = (at: EntryAt, files: EntryFiles): Checked =>
  joinChecked(
    [
      ...files.raw,
    ].flatMap(([fileKey, setting]) => [
      createChecked([
        ...checkPresetText({
          subject: at.subject,
          text: fileKey,
          where: TextPlace.File,
        }),
        ...checkFormat({
          subject: at.isBase ? at.shown : at.subject,
          key: getFilePath(fileKey).replace(KEY_TAG, ''),
          raw: setting,
        }),
      ]),
      checkValue(at, {
        depth: 0,
        isItem: false,
        raw: setting,
        texts: files.texts,
      }),
    ]),
  );

export { checkEntryFiles, resolveCopy };
