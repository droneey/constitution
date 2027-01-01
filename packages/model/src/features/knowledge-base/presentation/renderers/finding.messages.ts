import { MarkNamespace, writeMark } from '../../domain/document/value-objects';
import { FindingCode } from '../../domain/finding/value-objects';
import { FORMAT_TAGS, PresetTag } from '../../domain/preset/value-objects';
import type { Describe } from './finding-reason.messages';
import { writeList, writeTags } from './finding-reason.messages';

type VariedCode =
  | FindingCode.BackreferenceWithoutInstance
  | FindingCode.FormatUnknown
  | FindingCode.JoinUnwritable
  | FindingCode.LayoutRestated
  | FindingCode.MissingField
  | FindingCode.NotList
  | FindingCode.NotRecord
  | FindingCode.OverrideNotLower
  | FindingCode.RecordMisplaced
  | FindingCode.SetWithoutEffect
  | FindingCode.Unreadable
  | FindingCode.ValueOfWrongType;

const codeMessages = {
  [FindingCode.AboutNotKind]: (subject, [concept = '', played = '']) =>
    `${subject}: its subject \`${concept}\` is no kind of \`${played}\`, the concept its role plays`,
  [FindingCode.AboutNotRole]: (subject, [factType = '', role = '']) =>
    `${subject}: \`${role}\` is no role of the fact type \`${factType}\``,
  [FindingCode.AboutNotUsed]: (subject, [concept = '']) =>
    `${subject}: no record the rule reads is a kind of its subject \`${concept}\``,
  [FindingCode.AdmittedIsKinWord]: (subject, [word = '', other = '']) =>
    `${subject}: its admitted word \`${word}\` names \`${other}\`, a wider or narrower concept`,
  [FindingCode.AdmittedWord]: (subject, [word = '', concept = '']) =>
    `${subject}: writes the admitted word \`${word}\` for \`${concept}\`, not its term`,
  [FindingCode.AgainstTheChain]: (subject, [other = '']) =>
    `${subject}: requires \`${other}\`, against the chain of layers`,
  [FindingCode.BadValue]: (subject, values) =>
    `${subject}: holds a bad value: ${writeList(values)}`,
  [FindingCode.BaseClash]: (subject, [other = '', name = '']) =>
    `${subject}: writes \`${name}\` as \`${other}\` does, and neither includes the other`,
  [FindingCode.BaseHoldsWhole]: (subject, [tool = '']) =>
    `${subject}: the base of \`${tool}\` holds no rule, so it has no \`whole\``,
  [FindingCode.BaseLeafHeldByRule]: (subject, [leaf = '', rule = '']) =>
    `${subject}: \`${leaf}\` is written by the rule \`${rule}\` too`,
  [FindingCode.BaseLiteralIsName]: (subject, [parameter = '', literal = '', leaf = '']) =>
    `${subject}: \`${leaf}\` writes \`${literal}\`, the name parameter \`${parameter}\` holds`,
  [FindingCode.BaseLiteralIsParameter]: (subject, [parameter = '', literal = '', leaf = '']) =>
    `${subject}: \`${leaf}\` writes \`${literal}\`, the value of parameter \`${parameter}\``,
  [FindingCode.BaseReadsRecord]: (subject, [kind = '', record = '']) =>
    `${subject}: the base reads the ${kind} \`${record}\`, and a base reads no record`,
  [FindingCode.BoldNamesNothing]: (subject, [word = '']) =>
    `${subject}: its bold \`${word}\` names no concept`,
  [FindingCode.BookFoundTwice]: (subject, [book = '', ...names]) =>
    `${subject}: the books its \`books\` names at ${writeList(names)} are one book, \`${book}\`, found twice`,
  [FindingCode.BookRecordMissing]: (subject) =>
    `${subject}: the book holds no book.yaml, or one that is no plain file or no plain text`,
  [FindingCode.ChapterDiffers]: (subject, [own = '', other = '']) =>
    `${subject}: \`${own}\` places this chapter otherwise than \`${other}\` does`,
  [FindingCode.ChapterInCore]: (subject) => `${subject}: core holds no chapter`,
  [FindingCode.ChapterRecordMissing]: (subject, [folder = '']) =>
    `${subject}: \`${folder}\` holds no chapter.yaml`,
  [FindingCode.ConceptNotKind]: (subject, [target = '', own = '', other = '']) =>
    `${subject}: tightens \`${target}\`, though its subject \`${own}\` is no kind of \`${other}\``,
  [FindingCode.CopyReadsRecord]: (subject, [path = '', variable = '']) =>
    `${subject}: the copied \`${path}\` reads \`${variable}\`, a record of the model`,
  [FindingCode.Cycle]: (subject, [target = '']) =>
    `${subject}: tightens \`${target}\`, which tightens it back`,
  [FindingCode.DefinitionHoldsDefault]: (subject, [word = '']) =>
    `${subject}: its definition holds \`${word}\`, a parameter's default`,
  [FindingCode.DefinitionNamesNothing]: (subject, [word = '']) =>
    `${subject}: its definition marks \`${word}\`, which names no concept`,
  [FindingCode.DuplicateId]: (subject, places) =>
    `${subject}: the id is written again, at ${writeList(places)}`,
  [FindingCode.EmptySection]: (subject, [section = '']) =>
    `${subject}: its \`## ${section}\` is empty`,
  [FindingCode.EntryLiteralIsParameter]: (subject, [parameter = '', literal = '', file = '']) =>
    `${subject}: in \`${file}\`, its entry writes \`${literal}\`, the value of parameter \`${parameter}\``,
  [FindingCode.EntryLiteralIsPlace]: (subject, [concept = '', literal = '', file = '']) =>
    `${subject}: in \`${file}\`, its entry writes \`${literal}\`, the place of \`${concept}\``,
  [FindingCode.EntryOutsideScope]: (subject, [rule = '', place = '']) =>
    `${subject}: its entry of \`${rule}\` names a rule of \`${place}\`, outside what the book requires`,
  [FindingCode.EventInCore]: (subject, [concept = '']) =>
    `${subject}: an event marker of \`${concept}\` lies in core`,
  [FindingCode.ExtraField]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is no field of the record`,
  [FindingCode.FactTypeDiffers]: (subject, [target = '', own = '', other = '']) =>
    `${subject}: tightens \`${target}\`, a rule of the fact type \`${other}\`, not \`${own}\``,
  [FindingCode.FixtureNotRun]: (subject, [marker = '', fixture = '']) =>
    `${subject}: the fixture \`${fixture}\` of \`${marker}\` never ran`,
  [FindingCode.GenusCycle]: (subject, [genus = '']) =>
    `${subject}: its genus \`${genus}\` is, through its genera, a kind of it`,
  [FindingCode.GrammarMissing]: (subject, [marker = '', grammar = '']) =>
    `${subject}: \`${marker}\` reads the grammar \`${grammar}\`, which the book does not bring; one of a book it requires is named \`<book>/<name>\``,
  [FindingCode.GrammarRefused]: (subject) => `${subject}: a grammar the parser cannot use`,
  [FindingCode.HostMarksNoFile]: (subject, [host = '']) =>
    `${subject}: its host \`${host}\` marks no file`,
  [FindingCode.JoinEmpty]: (subject, [place = '', file = '']) =>
    `${subject}: in \`${file}\`, the place \`${place}\` joins nothing`,
  [FindingCode.LeafClash]: (subject, [other = '', name = '', file = '']) =>
    `${subject}: in \`${file}\`, writes \`${name}\` as \`${other}\` does, and neither holds the leaf`,
  [FindingCode.LevelWeaker]: (subject, [target = '']) =>
    `${subject}: tightens \`${target}\` at a weaker level`,
  [FindingCode.LiteralHouseForm]: (subject, [parameter = '', word = '']) =>
    `${subject}: writes \`${word}\` in the house form of parameter \`${parameter}\``,
  [FindingCode.LiteralInStatement]: (subject, [parameter = '', literal = '']) =>
    `${subject}: its statement writes \`${literal}\`, the value of parameter \`${parameter}\``,
  [FindingCode.LiteralIsName]: (subject, [parameter = '', word = '']) =>
    `${subject}: writes \`${word}\`, the name parameter \`${parameter}\` holds`,
  [FindingCode.LiteralNotOwned]: (subject, [span = '', places = '']) =>
    `${subject}: writes \`${span}\`, which markers of ${places} mark`,
  [FindingCode.MarkerRestated]: (subject, [other = '']) =>
    `${subject}: restates the marker \`${other}\``,
  [FindingCode.MarkerWithoutFixtures]: (subject, [marker = '', side = '']) =>
    `${subject}: \`${marker}\` has no \`${side}\` fixture`,
  [FindingCode.Misplaced]: (subject, values) =>
    `${subject}: lies outside its place: ${writeList(values)}`,
  [FindingCode.MissingSection]: (subject, [section = '']) =>
    `${subject}: misses its \`## ${section}\``,
  [FindingCode.NamesSpecificChapter]: (subject, [chapter = '', field = '']) =>
    `${subject}: its \`${field}\` names the specific chapter \`${chapter}\``,
  [FindingCode.NamesNothing]: (subject, [kind = '', via = '', target = '']) =>
    `${subject}: the ${kind}'s \`${via}\` names \`${target}\`, which is nothing`,
  [FindingCode.NearDuplicateUnlinked]: (subject, [other = '']) =>
    `${subject}: nearly restates \`${other}\`, and neither names the other`,
  [FindingCode.NegativeFixtureMatched]: (subject, [marker = '', fixture = '']) =>
    `${subject}: \`${marker}\` marks its negative fixture ${fixture}`,
  [FindingCode.NoBlankLine]: (subject) => `${subject}: no blank line follows the front matter`,
  [FindingCode.NoFrontMatter]: (subject) => `${subject}: the rule file holds no front matter`,
  [FindingCode.NotRuleFile]: (subject) => `${subject}: a rules folder holds only rule files`,
  [FindingCode.OverrideBindsNothing]: (subject, [rule = '']) =>
    `${subject}: its override of \`${rule}\` binds no rule`,
  [FindingCode.OverrideInOffChapter]: (subject, [rule = '']) =>
    `${subject}: its override of \`${rule}\` lies in a chapter it turns off`,
  [FindingCode.OverrideWithoutReason]: (subject, [rule = '']) =>
    `${subject}: its override of \`${rule}\` gives no reason`,
  [FindingCode.ParameterCollision]: (subject, [other = '', word = '', place = '']) =>
    `${subject}: writes \`${word}\` at \`${place}\`, as parameter \`${other}\` does`,
  [FindingCode.ParameterOutsideCode]: (subject, [parameter = '']) =>
    `${subject}: its statement reads parameter \`${parameter}\` outside a code span`,
  [FindingCode.PartCycle]: (subject, [whole = '']) =>
    `${subject}: is part of \`${whole}\`, which is part of it`,
  [FindingCode.PartInInstanceUntested]: (subject, [whole = '', part = '', file = '']) =>
    `${subject}: in \`${file}\`, no fixture tests \`${part}\` within an instance of \`${whole}\``,
  [FindingCode.PlacementUndecided]: (subject, tied) =>
    `${subject}: its place is undecided between ${writeList(tied)}`,
  [FindingCode.PositiveFixtureMissed]: (subject, [marker = '', fixture = '']) =>
    `${subject}: \`${marker}\` misses its positive fixture ${fixture}`,
  [FindingCode.PresetFileMisplaced]: (subject, [owner = '', key = '']) =>
    `${subject}: \`${owner}\` writes \`${key}\` in another chapter's presets folder`,
  [FindingCode.PresetReadsForeignMarker]: (subject, [concept = '', file = '']) =>
    `${subject}: in \`${file}\`, reads the marker of \`${concept}\`, which the rule never names`,
  [FindingCode.PresetReadsForeignParameter]: (subject, [parameter = '', file = '']) =>
    `${subject}: in \`${file}\`, reads parameter \`${parameter}\`, which the rule never reads`,
  [FindingCode.ReadingNamesNoRole]: (subject, [role = '']) =>
    `${subject}: its reading names \`${role}\`, no role of it`,
  [FindingCode.RecordFileMissing]: (subject, [file = '']) => `${subject}: holds no \`${file}\``,
  [FindingCode.RecordUnused]: (subject, [kind = '']) => `${subject}: no record reads this ${kind}`,
  [FindingCode.ReferenceCycle]: (subject, [concept = '']) =>
    `${subject}: its references lead back to the place of \`${concept}\``,
  [FindingCode.RefersOutsideScope]: (subject, [via = '', target = '', place = '']) =>
    `${subject}: its \`${via}\` names \`${target}\`, whose \`${place}\` is outside its scope`,
  [FindingCode.RequiresCycle]: (subject, [other = '']) =>
    `${subject}: requires \`${other}\`, which requires it`,
  [FindingCode.RequiresParent]: (subject, [other = '']) =>
    `${subject}: requires \`${other}\`, its own parent`,
  [FindingCode.RequiresRedundant]: (subject, [other = '', through = '']) =>
    `${subject}: requires \`${other}\`, which \`${through}\` requires already`,
  [FindingCode.RequiresUnmet]: (subject, [chapter = '', other = '']) =>
    `${subject}: \`${chapter}\` requires \`${other}\`, which it does not hold`,
  [FindingCode.RoleDiffers]: (subject, [target = '', own = '', other = '']) =>
    `${subject}: tightens \`${target}\`, a rule of the role \`${other}\`, not \`${own}\``,
  [FindingCode.RuleIdInStatement]: (subject, [other = '']) =>
    `${subject}: its statement names the rule \`${other}\` by its id`,
  [FindingCode.SetClash]: (subject, [declaration = '']) =>
    `${subject}: \`${declaration}\` takes two values of it, neither outranking the other`,
  [FindingCode.SetInNoPlace]: (subject, [parameter = '', concept = '']) =>
    `${subject}: sets \`${parameter}\` in the place of \`${concept}\`, which marks no file`,
  [FindingCode.TermUnmarked]: (subject, [word = '']) =>
    `${subject}: writes the term \`${word}\` unmarked`,
  [FindingCode.TightensOutsideScope]: (subject, [target = '', place = '']) =>
    `${subject}: tightens \`${target}\`, whose \`${place}\` is outside its scope`,
  [FindingCode.UnknownFile]: (subject) => `${subject}: an unknown file`,
  [FindingCode.UnknownFolder]: (subject) => `${subject}: an unknown folder`,
  [FindingCode.ValueMarksNothing]: (subject, [parameter = '', marker = '']) =>
    `${subject}: its value of \`${parameter}\` leaves \`${marker}\` marking nothing`,
  [FindingCode.ValueUnset]: (subject, [rule = '', parameter = '']) =>
    `${subject}: \`${rule}\` reads parameter \`${parameter}\`, which nothing sets`,
  [FindingCode.WhenWider]: (subject, [target = '', chapter = '']) =>
    `${subject}: tightens \`${target}\` where \`${chapter}\` widens its conditions`,
  [FindingCode.WithImplied]: (subject, values) =>
    `${subject}: its \`with\` names a chapter another one implies: ${writeList(values)}`,
  [FindingCode.WithNeedUnread]: (subject, [chapter = '']) =>
    `${subject}: needs \`${chapter}\`, and nothing reads it`,
  [FindingCode.WithNotNeeded]: (subject, [chapter = '']) =>
    `${subject}: its \`with\` names \`${chapter}\`, which it does not need`,
  [FindingCode.WordNamesTwoConcepts]: (subject, [first = '', second = '']) =>
    `${subject}: the word names both \`${first}\` and \`${second}\``,
  [FindingCode.WordSenseToCheck]: (subject, [word = '']) =>
    `${subject}: check the sense in which it writes \`${word}\``,
  [FindingCode.WrongType]: (subject, values) =>
    `${subject}: holds a value of the wrong type: ${writeList(values)}`,
} satisfies Readonly<Record<Exclude<FindingCode, VariedCode>, Describe>>;

type MessageParts<TPart extends string> = Readonly<Record<TPart | 'subject', string>>;

interface SetWithoutEffectParts {
  readonly subject: string;
  readonly under: readonly string[];
}

const writeBackreferenceWithoutInstanceMessage = (
  { concept, subject }: MessageParts<'concept'>,
  [, file = '']: readonly string[],
): string => `${subject}: in \`${file}\`, a backreference has no instance to read: ${concept}`;

const writeFormatUnknownMessage = (
  { kind, subject }: MessageParts<'kind'>,
  [key = '']: readonly string[],
): string =>
  `${subject}: \`${key}\` holds ${kind} under a name with no extension the program writes; tag a map with its format (${writeTags(FORMAT_TAGS)}), or write lines or !${PresetTag.Copy}`;

const writeJoinUnwritableMessage = (
  { form, subject }: MessageParts<'form'>,
  [concept = '', , file = '']: readonly string[],
): string => `${subject}: in \`${file}\`, no regex writes the place of \`${concept}\` by ${form}`;

const writeLayoutRestatedMessage = (
  { subject, where }: MessageParts<'where'>,
  [kind = '', text = '']: readonly string[],
): string =>
  `${subject}: the ${kind} writes the presets' layout as text, \`${text}\`, in ${where}; write ${writeMark(MarkNamespace.Constitution, 'presets')}`;

const writeMissingFieldsMessage = (subject: string, fields: readonly string[]): string =>
  `${subject}: writes none of ${writeList(fields)}`;

const writeMissingFieldMessage = (subject: string, fields: readonly string[]): string =>
  `${subject}: misses the field ${writeList(fields)}`;

const writeNotListMessage = ({ kind, subject }: MessageParts<'kind'>): string =>
  `${subject}: is ${kind}, not a list`;

const writeNotRecordMessage = ({ kind, subject }: MessageParts<'kind'>): string =>
  `${subject}: is ${kind}, not a map`;

const writeLevelMissingMessage = (subject: string, [rule = '']: readonly string[]): string =>
  `${subject}: its override of \`${rule}\` names no level`;

const writeOverrideNotLowerMessage = (
  subject: string,
  [rule = '', level = '']: readonly string[],
): string => `${subject}: its override of \`${rule}\` to \`${level}\` lowers nothing`;

const writeRecordMisplacedMessage = (
  { place, subject }: MessageParts<'place'>,
  [record = '']: readonly string[],
): string => `${subject}: \`${record}\` lies outside ${place}, where it belongs`;

const writeSetWithoutEffectMessage = (
  { subject, under }: SetWithoutEffectParts,
  [parameter = '']: readonly string[],
): string => `${subject}: its value of \`${parameter}\` adds nothing to ${under.join(' and ')}`;

const writeUnreadableMessage = ({ cause, subject }: MessageParts<'cause'>): string =>
  `${subject}: cannot be read, since ${cause}`;

const writeWrongTypeMessage = (
  subject: string,
  describeSetter: Describe,
  values: readonly string[],
): string => `${subject}: ${describeSetter('', values)} is not of the parameter's type`;

export type { VariedCode };
export {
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
};
