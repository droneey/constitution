import { YamlKind, YamlRefusal } from '../../domain/document/value-objects';
import type { Finding } from '../../domain/finding/value-objects';
import { FindingCode, FindingReason } from '../../domain/finding/value-objects';
import type { VariedCode } from './finding.messages';
import {
  backreferenceWithoutInstanceMessage,
  codeMessages,
  formatUnknownMessage,
  joinUnwritableMessage,
  layoutRestatedMessage,
  levelMissingMessage,
  missingFieldMessage,
  missingFieldsMessage,
  notListMessage,
  notRecordMessage,
  overrideNotLowerMessage,
  recordMisplacedMessage,
  setWithoutEffectMessage,
  unreadableMessage,
  wrongTypeMessage,
} from './finding.messages';
import type { Describe } from './finding-reason.messages';
import {
  givenNotAllowedMessage,
  kindMessages,
  placedRefusalMessage,
  reasonMessages,
  reasonValueMessage,
  refusalMessages,
  taggedKindMessage,
  unknownKindMessage,
  unknownRefusalMessage,
  valueMessage,
  valueNotAllowedMessage,
} from './finding-reason.messages';

const describeKind = (values: readonly string[]): string => {
  const [kind, tag] = values;
  const known = Object.values(YamlKind).find((member) => member === kind);
  const text = known === undefined ? unknownKindMessage(values) : kindMessages[known];

  return tag === undefined ? text : taggedKindMessage(text, values);
};

const describeRefusal = (values: readonly string[]): string => {
  const [cause, line] = values;
  const known = Object.values(YamlRefusal).find((member) => member === cause);
  const text = known === undefined ? unknownRefusalMessage(values) : refusalMessages[known];

  return line === undefined ? text : placedRefusalMessage(text, values);
};

const findReason = (code: string | undefined): FindingReason | undefined =>
  Object.values(FindingReason).find((member) => member === code);

const reasonTexts: Readonly<Record<FindingReason, Describe>> = {
  ...reasonMessages,
  [FindingReason.ValueNotAllowed]: (subject, values) =>
    values[1] === undefined
      ? valueNotAllowedMessage(subject, values)
      : givenNotAllowedMessage(subject, values),
};

// Why: a reason that stands in the place of a value is read as the words it names, any other value as itself.
const writeValue = (written: string | undefined): string => {
  const reason = findReason(written);

  return reason === undefined ? valueMessage(written) : reasonValueMessage(reasonTexts[reason]);
};

const variedTexts: Readonly<Record<VariedCode, Describe>> = {
  [FindingCode.BackreferenceWithoutInstance]: (subject, values) =>
    backreferenceWithoutInstanceMessage(subject, values, writeValue(values[0])),
  [FindingCode.FormatUnknown]: (subject, values) =>
    formatUnknownMessage(subject, values, describeKind(values.slice(1))),
  [FindingCode.JoinUnwritable]: (subject, values) =>
    joinUnwritableMessage(subject, values, writeValue(values[1])),
  [FindingCode.LayoutRestated]: (subject, values) =>
    layoutRestatedMessage(subject, values, writeValue(values[2])),
  [FindingCode.MissingField]: (subject, fields) =>
    fields.length > 1
      ? missingFieldsMessage(subject, fields)
      : missingFieldMessage(subject, fields),
  [FindingCode.NotList]: (subject, kind) => notListMessage(subject, describeKind(kind)),
  [FindingCode.NotRecord]: (subject, kind) => notRecordMessage(subject, describeKind(kind)),
  [FindingCode.OverrideNotLower]: (subject, values) =>
    values[1] === undefined
      ? levelMissingMessage(subject, values)
      : overrideNotLowerMessage(subject, values),
  [FindingCode.RecordMisplaced]: (subject, values) =>
    recordMisplacedMessage(subject, values, writeValue(values[1])),
  [FindingCode.SetWithoutEffect]: (subject, values) =>
    setWithoutEffectMessage(subject, values, values.slice(1).map(writeValue)),
  [FindingCode.Unreadable]: (subject, cause) => unreadableMessage(subject, describeRefusal(cause)),
  [FindingCode.ValueOfWrongType]: (subject, [setter, ...rest]) =>
    wrongTypeMessage(subject, reasonTexts[findReason(setter) ?? FindingReason.Default], rest),
};

const codeTexts: Readonly<Record<FindingCode, Describe>> = {
  ...codeMessages,
  ...variedTexts,
};

// Why: these laws name the situation they found first, before the values, and the words for it say the rest.
const reasonedCodes: ReadonlySet<FindingCode> = new Set([
  FindingCode.BadValue,
  FindingCode.UnknownFile,
  FindingCode.UnknownFolder,
  FindingCode.WrongType,
]);

/**
 * Writes a finding as a sentence for a person: what breaks the law, and the values that show how. The wording is the
 * renderer's own and may change; a caller that branches reads the finding's code and detail, never this text.
 */
const describeFinding = (finding: Finding): string => {
  const [first, ...rest] = finding.detail;
  const reason = reasonedCodes.has(finding.code) ? findReason(first) : undefined;

  return reason === undefined
    ? codeTexts[finding.code](finding.subject, finding.detail)
    : reasonTexts[reason](finding.subject, rest);
};

export { describeFinding };
