import { YamlKind, YamlRefusal } from '../../domain/document/value-objects';
import type { Finding } from '../../domain/finding/value-objects';
import { FindingCode, FindingReason } from '../../domain/finding/value-objects';
import { requireDefined } from '../../domain/shared/utils';
import type { VariedCode } from './finding.messages';
import {
  codeMessages,
  writeBackreferenceWithoutInstanceMessage,
  writeFormatUnknownMessage,
  writeJoinUnwritableMessage,
  writeLayoutRestatedMessage,
  writeLevelMissingMessage,
  writeMissingFieldMessage,
  writeMissingFieldsMessage,
  writeNotListMessage,
  writeNotRecordMessage,
  writeOverrideNotLowerMessage,
  writeRecordMisplacedMessage,
  writeSetWithoutEffectMessage,
  writeUnreadableMessage,
  writeWrongTypeMessage,
} from './finding.messages';
import type { Describe } from './finding-reason.messages';
import {
  kindMessages,
  reasonMessages,
  refusalMessages,
  writeGivenNotAllowedMessage,
  writePlacedRefusalMessage,
  writeReasonValueMessage,
  writeTaggedKindMessage,
  writeUnknownKindMessage,
  writeUnknownRefusalMessage,
  writeValueMessage,
  writeValueNotAllowedMessage,
} from './finding-reason.messages';

const describeKind = (values: readonly string[]): string => {
  const [kind, tag] = values;
  const known = Object.values(YamlKind).find((member) => member === kind);
  const text = known === undefined ? writeUnknownKindMessage(values) : kindMessages[known];

  return tag === undefined ? text : writeTaggedKindMessage(text, values);
};

const describeRefusal = (values: readonly string[]): string => {
  const [cause, line] = values;
  const known = Object.values(YamlRefusal).find((member) => member === cause);
  const text = known === undefined ? writeUnknownRefusalMessage(values) : refusalMessages[known];

  return line === undefined ? text : writePlacedRefusalMessage(text, values);
};

const findReason = (code: string | undefined): FindingReason | undefined =>
  Object.values(FindingReason).find((member) => member === code);

const reasonTexts = {
  ...reasonMessages,
  [FindingReason.ValueNotAllowed]: (subject, values) =>
    values[1] === undefined
      ? writeValueNotAllowedMessage(subject, values)
      : writeGivenNotAllowedMessage(subject, values),
} satisfies Readonly<Record<FindingReason, Describe>>;

const writeValue = (written: string | undefined): string => {
  const reason = findReason(written);

  return reason === undefined
    ? writeValueMessage(written)
    : writeReasonValueMessage(reasonTexts[reason]);
};

// Why: a split is written as globs, never as a regex,
// so each of its kinds names what breaks it in words of its own.
const splitTexts: ReadonlyMap<string | undefined, Describe> = new Map(
  [
    FindingReason.Leak,
    FindingReason.Mixed,
    FindingReason.Partial,
  ].map((reason) => [
    reason,
    reasonTexts[reason],
  ]),
);

const joinUnwritableText: Describe = (subject, values) =>
  writeJoinUnwritableMessage(
    {
      form: writeValue(values[1]),
      subject,
    },
    values,
  );

const variedTexts = {
  [FindingCode.BackreferenceWithoutInstance]: (subject, values) =>
    writeBackreferenceWithoutInstanceMessage(
      {
        concept: writeValue(values[0]),
        subject,
      },
      values,
    ),
  [FindingCode.FormatUnknown]: (subject, values) =>
    writeFormatUnknownMessage(
      {
        kind: describeKind(values.slice(1)),
        subject,
      },
      values,
    ),
  [FindingCode.JoinUnwritable]: (subject, values) =>
    (splitTexts.get(values[1]) ?? joinUnwritableText)(subject, values),
  [FindingCode.LayoutRestated]: (subject, values) =>
    writeLayoutRestatedMessage(
      {
        subject,
        where: writeValue(values[2]),
      },
      values,
    ),
  [FindingCode.MissingField]: (subject, fields) =>
    fields.length > 1
      ? writeMissingFieldsMessage(subject, fields)
      : writeMissingFieldMessage(subject, fields),
  [FindingCode.NotList]: (subject, kind) =>
    writeNotListMessage({
      kind: describeKind(kind),
      subject,
    }),
  [FindingCode.NotRecord]: (subject, kind) =>
    writeNotRecordMessage({
      kind: describeKind(kind),
      subject,
    }),
  [FindingCode.OverrideNotLower]: (subject, values) =>
    values[1] === undefined
      ? writeLevelMissingMessage(subject, values)
      : writeOverrideNotLowerMessage(subject, values),
  [FindingCode.RecordMisplaced]: (subject, values) =>
    writeRecordMisplacedMessage(
      {
        place: writeValue(values[1]),
        subject,
      },
      values,
    ),
  [FindingCode.SetWithoutEffect]: (subject, values) =>
    writeSetWithoutEffectMessage(
      {
        subject,
        under: values.slice(1).map(writeValue),
      },
      values,
    ),
  [FindingCode.Unreadable]: (subject, cause) =>
    writeUnreadableMessage({
      cause: describeRefusal(cause),
      subject,
    }),
  [FindingCode.ValueOfWrongType]: (subject, [setter, ...rest]) =>
    writeWrongTypeMessage(
      subject,
      // Stryker disable next-line StringLiteral: the message only a person reads
      reasonTexts[requireDefined(findReason(setter), 'A value of a wrong type names its setter')],
      rest,
    ),
} satisfies Readonly<Record<VariedCode, Describe>>;

const codeTexts = {
  ...codeMessages,
  ...variedTexts,
} satisfies Readonly<Record<FindingCode, Describe>>;

// Why: these laws name the situation they found first, before the values,
// and the words for it say the rest.
const reasonedCodes: ReadonlySet<FindingCode> = new Set([
  FindingCode.BadValue,
  FindingCode.GrammarRefused,
  FindingCode.UnknownFile,
  FindingCode.UnknownFolder,
  FindingCode.WrongType,
]);

/**
 * Writes a finding as a sentence for a person: what breaks the law, and the values that show how.
 * The wording is the renderer's own and may change;
 * a caller that branches reads the finding's code and detail, never this text.
 */
const describeFinding = (finding: Finding): string => {
  const [first, ...rest] = finding.detail;
  const reason = reasonedCodes.has(finding.code) ? findReason(first) : undefined;

  return reason === undefined
    ? codeTexts[finding.code](finding.subject, finding.detail)
    : reasonTexts[reason](finding.subject, rest);
};

export { describeFinding };
