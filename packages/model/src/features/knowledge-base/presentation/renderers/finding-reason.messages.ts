import {
  MarkNamespace,
  SplitPart,
  writeMark,
  YamlKind,
  YamlRefusal,
} from '../../domain/document/value-objects';
import { FindingReason } from '../../domain/finding/value-objects';
import {
  excludeVariable,
  FORMAT_TAGS,
  membersVariable,
  PresetTag,
  UnitValue,
  VALUE_TAGS,
} from '../../domain/preset/value-objects';

type Describe = (subject: string, values: readonly string[]) => string;

type VariedReason = FindingReason.ValueNotAllowed;

const writeList = (values: readonly string[]): string =>
  values.map((written) => `\`${written}\``).join(', ');

const writeTags = (tags: readonly PresetTag[]): string => tags.map((tag) => `!${tag}`).join(', ');

const unitTop = writeMark(MarkNamespace.Unit, UnitValue.Top);
const unitLeaf = writeMark(MarkNamespace.Unit, UnitValue.Leaf);
const markerConcept = writeMark(MarkNamespace.Marker, '<concept>');
const markerInclude = writeMark(MarkNamespace.Marker, `<concept>.${SplitPart.Include}`);
const markerExclude = writeMark(MarkNamespace.Marker, `<concept>.${SplitPart.Exclude}`);

const kindMessages = {
  [YamlKind.Boolean]: 'a boolean',
  [YamlKind.List]: 'a list',
  [YamlKind.Map]: 'a map',
  [YamlKind.None]: 'nothing',
  [YamlKind.Number]: 'a number',
  [YamlKind.Tagged]: 'a tagged node',
  [YamlKind.Text]: 'a text',
} satisfies Readonly<Record<YamlKind, string>>;

const refusalMessages = {
  [YamlRefusal.AliasCycle]: 'an alias holds itself',
  [YamlRefusal.KeyNotScalar]: 'a key is no text, number or boolean',
  [YamlRefusal.TooDeep]: 'it nests too deep',
  [YamlRefusal.TooLong]: 'it is too long',
  [YamlRefusal.TooManyNodes]: 'its aliases expand too many nodes',
  [YamlRefusal.Unparsable]: 'it is no YAML',
} satisfies Readonly<Record<YamlRefusal, string>>;

const reasonMessages = {
  [FindingReason.AboutExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is \`{ role, concept }\``,
  [FindingReason.BooleanExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is true or false`,
  [FindingReason.BookPartExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is \`<book>\` or \`<book>:<slice>\``,
  [FindingReason.BraceInGlob]: (subject, [field = '']) =>
    `${subject}: \`${field}\` holds no braces; write each alternative as its own glob`,
  [FindingReason.ChapterAsKey]: (subject, [key = '']) =>
    `${subject}: \`${key}\` is a chapter, and a chapter is a condition: write it in \`with\``,
  [FindingReason.ChapterIdExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is a chapter's id`,
  [FindingReason.ChapterLevel]: () => 'the chapter level',
  [FindingReason.ChaptersExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is a list of chapters`,
  [FindingReason.ConceptsExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is a list of concepts, [] for the whole unit`,
  [FindingReason.CopyNotWhole]: (subject) =>
    `${subject}: a \`!${PresetTag.Copy}\` is a file key's whole value`,
  [FindingReason.CopyPathExpected]: (subject) =>
    `${subject}: a \`!${PresetTag.Copy}\` holds a path, relative to the preset file`,
  [FindingReason.CopyPathReadsVariable]: (subject, [path = '']) =>
    `${subject}: \`!${PresetTag.Copy} ${path}\` names a file of the entry's book relative to the preset file, and its path reads no variable`,
  [FindingReason.CopyTargetMissing]: (subject, [path = '']) =>
    `${subject}: \`!${PresetTag.Copy} ${path}\` names no file of the book`,
  [FindingReason.CoreRequires]: (subject, [field = '']) =>
    `${subject}: core's \`${field}\` is empty, since core requires nothing`,
  [FindingReason.Default]: () => 'the default',
  [FindingReason.EntriesExpected]: (subject, [file = '']) =>
    `${subject}: its value in \`${file}\` is a list of entries`,
  [FindingReason.EntryExpected]: (subject, [file = '']) =>
    `${subject}: each entry in \`${file}\` is a map`,
  [FindingReason.FileNotCopied]: (subject) => `${subject}: no entry copies this file`,
  [FindingReason.FileOutsideLayout]: (subject) => `${subject}: no file of a book lies here`,
  [FindingReason.FolderInSlice]: (subject) =>
    `${subject}: a slice holds only \`rules/\` and \`presets/\``,
  [FindingReason.FormatTagNotWhole]: (subject, [tag = '']) =>
    `${subject}: the format tag \`!${tag}\` is a file key's whole value`,
  [FindingReason.FormsMany]: (subject, forms) =>
    `${subject}: a marker has one form, not ${writeList(forms)}`,
  [FindingReason.GlobExpected]: (subject, [field = '']) => `${subject}: \`${field}\` is a glob`,
  [FindingReason.GlobReadsNoAtom]: (subject, [field = '', parameter = '']) =>
    `${subject}: \`${field}\` reads \`${parameter}\`, whose value is no atom of a glob`,
  [FindingReason.GlobReadsOther]: (subject, [field = '', variable = '']) =>
    `${subject}: an item of \`${field}\` reads only parameters, markers and presets, not \`${variable}\``,
  [FindingReason.GlobsExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is a list of globs, \`!\` before one that excludes`,
  [FindingReason.GoneFolders]: (subject, [variable = '']) =>
    `${subject}: \`${variable}\` is gone; a unit's place among folders is a marker's (${markerConcept}), or review's`,
  [FindingReason.GoneIsRoot]: (subject, [variable = '']) =>
    `${subject}: \`${variable}\` is gone; a setting for a unit that holds others is a plain key whose value reads ${membersVariable}`,
  [FindingReason.GoneMembers]: (subject, [variable = '']) =>
    `${subject}: \`${variable}\` is gone; write ${membersVariable}, a whole list item`,
  [FindingReason.GoneNamespace]: (subject, [variable = '']) =>
    `${subject}: \`${variable}\` is gone; a condition is \`with\`, and a file's unit a start (${unitTop}/, ${unitLeaf}/)`,
  [FindingReason.GoneRun]: (subject, [variable = '']) =>
    `${subject}: \`${variable}\` is gone: the Constitution does not run a unit's checks`,
  [FindingReason.GoneTop]: (subject, [variable = '']) =>
    `${subject}: \`${variable}\` is gone; write the file key as ${unitTop}/<path>`,
  [FindingReason.GoneValue]: (subject, [variable = '']) => `${subject}: \`${variable}\` is gone`,
  [FindingReason.GuardFolders]: (subject, [key = '']) =>
    `${subject}: \`${key}\`: a \`?\` guard is gone, and \`with\` is the only condition; a unit's place among folders is a marker's (${markerConcept}), or review's`,
  [FindingReason.GuardInKey]: (subject, [key = '']) =>
    `${subject}: \`${key}\`: a \`?\` guard is gone, and \`with\` is the only condition`,
  [FindingReason.GuardLeaf]: (subject, [key = '', path = '']) =>
    `${subject}: \`${key}\`: a \`?\` guard is gone, and \`with\` is the only condition; write ${unitLeaf}/${path}`,
  [FindingReason.GuardMembers]: (subject, [key = '', path = '']) =>
    `${subject}: \`${key}\`: a \`?\` guard is gone, and \`with\` is the only condition; write ${path}, a plain key whose value reads ${membersVariable}`,
  [FindingReason.GuardTop]: (subject, [key = '', path = '']) =>
    `${subject}: \`${key}\`: a \`?\` guard is gone, and \`with\` is the only condition; write ${unitTop}/${path}`,
  [FindingReason.GuardWith]: (subject, [key = '']) =>
    `${subject}: \`${key}\`: a \`?\` guard is gone, and \`with\` is the only condition; a unit start (${unitTop}/, ${unitLeaf}/) says where a file lies`,
  [FindingReason.GrammarIncompatible]: (subject) =>
    `${subject}: the parser does not read this grammar: it was built for another version, or fails as it reads`,
  [FindingReason.GrammarNotAlone]: (subject) =>
    `${subject}: it holds no language, or asks for more than a grammar may, such as to run code, load a library or print`,
  [FindingReason.GrammarNotWasm]: (subject) => `${subject}: it is no WebAssembly module`,
  [FindingReason.GrammarOutsideFolder]: (subject) =>
    `${subject}: a layer holds no \`.wasm\` file; a grammar lies in \`grammars/\` at the book's top`,
  [FindingReason.GrammarUnread]: (subject) =>
    `${subject}: the grammar was not read: it is no plain file, or larger than a grammar may be`,
  [FindingReason.Instance]: () => 'its instance',
  [FindingReason.Leak]: (subject, [concept = '', , file = '']) =>
    `${subject}: in \`${file}\`, the split of \`${concept}\` leaks: a list misses a \`!\` glob of the split or holds a glob after a \`!\``,
  [FindingReason.ListExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is a list ([] when empty)`,
  [FindingReason.MapExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is a map ({} when empty)`,
  [FindingReason.Mixed]: (subject, [negated = '', , file = '']) =>
    `${subject}: in \`${file}\`, \`${negated}\` starts with \`!\` beside a split, whose tool reads it as a name`,
  [FindingReason.NegationInExclude]: (subject, [field = '']) =>
    `${subject}: a glob of \`${field}\` only leaves a path out, so it never starts with \`!\``,
  [FindingReason.NegFixture]: () => 'a negative fixture',
  [FindingReason.NoInstance]: () => 'no place captures one',
  [FindingReason.NotChapter]: (subject) =>
    `${subject}: a layer holds only chapters, each folder named \`@<chapter>\``,
  [FindingReason.NotChapterOrSlice]: (subject) =>
    `${subject}: a chapter level holds only chapters (\`@\`) and slices (\`_\`)`,
  [FindingReason.NotGeneratorValue]: (subject, [variable = '']) =>
    `${subject}: \`${variable}\` is no value the generator writes`,
  [FindingReason.NotGrammarFile]: (subject) =>
    `${subject}: \`grammars/\` holds only grammars, each a file named \`<name>.wasm\` in lower-case letters, digits, \`-\` and \`_\`, the first a letter or a digit`,
  [FindingReason.NotLayer]: (subject) => `${subject}: a folder that holds a chapter is a layer`,
  [FindingReason.OverrideExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is \`{ rule | chapter, level, reason }\``,
  [FindingReason.OverrideNotQualified]: (subject, [field = '', rule = '']) =>
    `${subject}: \`${field}\` names \`${rule}\`, which is no \`<book>/<rule id>\` or \`<book>/<chapter>\``,
  [FindingReason.Partial]: (subject, [concept = '', , file = '']) =>
    `${subject}: in \`${file}\`, the split of \`${concept}\` writes one form without the other, or both in one list`,
  [FindingReason.Pattern]: () => 'its pattern',
  [FindingReason.PosFixture]: () => 'a positive fixture',
  [FindingReason.PresetMapExpected]: (subject) =>
    `${subject}: a preset file is a map from a rule id, or \`*\`, to a list of entries`,
  [FindingReason.QueryExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is \`{ grammars: [<grammar>, …], query: <query> }\``,
  [FindingReason.QuestionMarkInFileKey]: (subject, [key = '']) =>
    `${subject}: \`${key}\` holds a \`?\`, and a file key is a path`,
  [FindingReason.ReferenceInExclude]: (subject, [field = '']) =>
    `${subject}: a glob of \`${field}\` holds no reference to a marker`,
  [FindingReason.ReferenceNotWhole]: (subject, [field = '']) =>
    `${subject}: in \`${field}\`, a reference to a marker is a whole item, never part of a glob`,
  [FindingReason.RegexOutsideCore]: (subject, [field = '', ...constructs]) =>
    `${subject}: \`${field}\` holds a construct outside the core all engines share: ${writeList(constructs)}`,
  [FindingReason.RegexPlaceExpected]: (subject, [tag = '']) =>
    `${subject}: \`${tag}\` is '${markerConcept}', '${writeMark(MarkNamespace.Marker, '<whole>')}/${writeMark(MarkNamespace.Marker, '<part>')}', a list of them, '${excludeVariable}', or a text that reads a parameter and no place`,
  [FindingReason.RoleExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is \`{ id, concept }\``,
  [FindingReason.RulesOutsideSlice]: (subject) => `${subject}: rules lie in a slice, always`,
  [FindingReason.Set]: (_subject, [chapter = '']) => `the value \`${chapter}\` sets`,
  [FindingReason.SetItemExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is \`{ value, in }\``,
  [FindingReason.SlotGone]: (subject) =>
    `${subject}: slots are gone; no entry writes into another rule's value, and the tool's own composition does the rest`,
  [FindingReason.SplitNotWhole]: (subject, [text = '']) =>
    `${subject}: \`${text}\`: ${markerInclude} and ${markerExclude} are only a whole list item`,
  [FindingReason.SplitPartUnknown]: (subject, [variable = '']) =>
    `${subject}: \`${variable}\` is no part of a place; the parts are ${Object.values(SplitPart)
      .map((part) => writeMark(MarkNamespace.Marker, `<concept>.${part}`))
      .join(', ')}`,
  [FindingReason.TagCommandsRetired]: (subject, [tag = '']) =>
    `${subject}: \`!${tag}\` is retired; write one script per tool under the group prefix, run by the runner's prefix group`,
  [FindingReason.TagInheritsRetired]: (subject, [tag = '']) =>
    `${subject}: \`!${tag}\` is retired; the tool's own composition (its \`extends\`) does it`,
  [FindingReason.TagJsoncRetired]: (subject, [tag = '']) =>
    `${subject}: \`!${tag}\` is retired; a file's format is its extension, and JSON is read comment-tolerant`,
  [FindingReason.TagOnEntry]: (subject, [tag = '']) =>
    `${subject}: \`!${tag}\` marks an entry, and a tag never does; an entry that holds its rule wholly writes \`whole: true\` beside \`with\``,
  [FindingReason.TagPlaceRetired]: (subject, [tag = '']) =>
    `${subject}: \`!${tag}\` is retired; write \`!${PresetTag.Regex} '${markerConcept}'\`, the one translation of its place`,
  [FindingReason.TagReplaceRetired]: (subject, [tag = '']) =>
    `${subject}: \`!${tag}\` is retired; the entry whose conditions strictly include the other's holds the leaf`,
  [FindingReason.TagSortedRetired]: (subject, [tag = '']) =>
    `${subject}: \`!${tag}\` is retired; the output is written in a fixed order`,
  [FindingReason.TagTextRetired]: (subject, [tag = '']) =>
    `${subject}: \`!${tag}\` is retired; a \`!${PresetTag.Copy}\` is copied verbatim, so write the file key alone`,
  [FindingReason.TagUnknown]: (subject, [tag = '']) =>
    `${subject}: \`!${tag}\` is no tag of the closed set: ${writeTags([
      ...VALUE_TAGS,
      ...FORMAT_TAGS,
    ])}`,
  [FindingReason.TagUnknownOnKey]: (subject, [tag = '']) =>
    `${subject}: \`!${tag}\` is no tag of the closed set: ${writeTags(VALUE_TAGS)}`,
  [FindingReason.TagWordsRetired]: (subject, [tag = '']) =>
    `${subject}: \`!${tag}\` is retired; write the value as the tool reads it, since no tag joins words`,
  [FindingReason.TextExpected]: (subject, [field = '']) => `${subject}: \`${field}\` is a text`,
  [FindingReason.TextOrNoneExpected]: (subject, [field = '']) =>
    `${subject}: \`${field}\` is a text or null`,
  [FindingReason.TightenOnType]: (subject, [field = '', tighten = '', type = '']) =>
    `${subject}: \`${field}: ${tighten}\` does not order a parameter of type \`${type}\``,
  [FindingReason.UnitListInFileKey]: (subject, [text = '', variable = '']) =>
    `${subject}: \`${text}\`: ${variable} is only a whole list item, never a file key`,
  [FindingReason.UnitListInScalar]: (subject, [text = '', variable = '']) =>
    `${subject}: \`${text}\`: ${variable} is only a whole list item, never a scalar value`,
  [FindingReason.UnitListInSettingKey]: (subject, [text = '', variable = '']) =>
    `${subject}: \`${text}\`: ${variable} is only a whole list item, never a setting key`,
  [FindingReason.UnitListTwice]: (subject, [text = '', variable = '']) =>
    `${subject}: \`${text}\`: ${variable} is written once in an item`,
  [FindingReason.UnitStartNotFirst]: (subject, [key = '', start = '']) =>
    `${subject}: \`${key}\`: a unit start only begins a file key, as ${start}/<path>`,
  [FindingReason.UnitStartOutsideFileKey]: (subject, [text = '']) =>
    `${subject}: \`${text}\`: a unit start only begins a file key`,
  [FindingReason.UnitStartTwice]: (subject, [key = '']) =>
    `${subject}: \`${key}\` holds two unit starts, and a file key begins with one`,
  [FindingReason.UnitValuesClosed]: (subject, [variable = '']) =>
    `${subject}: \`${variable}\` is no unit value; the unit values are ${Object.values(UnitValue)
      .map((name) => writeMark(MarkNamespace.Unit, name))
      .join(', ')}`,
} satisfies Readonly<Record<Exclude<FindingReason, VariedReason>, Describe>>;

const writeUnknownKindMessage = ([kind = '']: readonly string[]): string => `\`${kind}\``;

const writeTaggedKindMessage = (text: string, [, tag = '']: readonly string[]): string =>
  `${text} \`!${tag}\``;

const writeUnknownRefusalMessage = ([cause = '']: readonly string[]): string => `\`${cause}\``;

const writePlacedRefusalMessage = (
  text: string,
  [, line = '', column = '']: readonly string[],
): string => `${text}, at line ${line}, column ${column}`;

const writeValueMessage = (written = ''): string => `\`${written}\``;

// Stryker disable next-line ArrayDeclaration: a reason that stands for a value reads no value, so none is handed to it
const writeReasonValueMessage = (describeReason: Describe): string => describeReason('', []);

const writeValueNotAllowedMessage = (subject: string, [field = '']: readonly string[]): string =>
  `${subject}: \`${field}\` holds a value it does not allow`;

const writeGivenNotAllowedMessage = (
  subject: string,
  [field = '', given = '']: readonly string[],
): string => `${subject}: \`${field}\` does not allow \`${given}\``;

export type { Describe };
export {
  kindMessages,
  reasonMessages,
  refusalMessages,
  writeGivenNotAllowedMessage,
  writeList,
  writePlacedRefusalMessage,
  writeReasonValueMessage,
  writeTaggedKindMessage,
  writeTags,
  writeUnknownKindMessage,
  writeUnknownRefusalMessage,
  writeValueMessage,
  writeValueNotAllowedMessage,
};
