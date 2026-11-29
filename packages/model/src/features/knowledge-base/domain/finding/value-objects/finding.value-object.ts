/** The family of laws a finding's law belongs to; each member's value is the short code a report shows for it. */
enum LawFamily {
  About = 'A1',
  Books = 'B',
  Defaults = 'V4',
  Markers = 'V7',
  Marking = 'V6',
  Dependencies = 'D',
  KinWords = 'V2',
  Lints = 'L',
  Names = 'A2',
  Notes = 'N',
  Parameters = 'P1',
  Presets = 'T4',
  PresetEntries = 'T5',
  Records = 'R0',
  Scope = 'S',
  Terms = 'V5',
  Tightening = 'P3',
  Values = 'P4',
  Vocabulary = 'V3',
  With = 'P2',
  Words = 'V1',
}

/** Which law a finding breaks, each member's value the name a report shows for it. */
enum FindingCode {
  AboutNotKind = 'about-not-a-kind',
  AboutNotRole = 'about-not-a-role',
  AboutNotUsed = 'about-not-used',
  AdmittedIsKinWord = 'admitted-is-kin-word',
  AdmittedWord = 'admitted-word',
  AgainstTheChain = 'against-the-chain',
  BackreferenceWithoutInstance = 'backreference-without-instance',
  BadValue = 'bad-value',
  BaseClash = 'base-clash',
  BaseHoldsWhole = 'base-holds-whole',
  BaseLeafHeldByRule = 'base-leaf-held-by-rule',
  BaseLiteralIsName = 'base-literal-is-name',
  BaseLiteralIsParameter = 'base-literal-is-parameter',
  BaseReadsRecord = 'base-reads-record',
  BoldNamesNothing = 'bold-names-nothing',
  BookRecordMissing = 'book-record-missing',
  ChapterDiffers = 'chapter-differs',
  ChapterInCore = 'chapter-in-core',
  ChapterRecordMissing = 'chapter-record-missing',
  ConceptNotKind = 'concept-not-a-kind',
  CopyReadsRecord = 'copy-reads-record',
  Cycle = 'cycle',
  DefinitionHoldsDefault = 'definition-holds-a-default',
  DefinitionNamesNothing = 'definition-names-nothing',
  DuplicateId = 'duplicate-id',
  EmptySection = 'empty-section',
  EntryLiteralIsParameter = 'entry-literal-is-parameter',
  EntryLiteralIsPlace = 'entry-literal-is-place',
  EntryOutsideScope = 'entry-outside-scope',
  EventInCore = 'event-in-core',
  ExtraField = 'extra-field',
  FactTypeDiffers = 'fact-type-differs',
  FixtureNotRun = 'fixture-not-run',
  FormatUnknown = 'format-unknown',
  GenusCycle = 'genus-cycle',
  GrammarMissing = 'grammar-missing',
  HostMarksNoFile = 'host-marks-no-file',
  JoinEmpty = 'join-empty',
  JoinUnwritable = 'join-unwritable',
  LayoutRestated = 'layout-restated',
  LeafClash = 'leaf-clash',
  LevelWeaker = 'level-weaker',
  LiteralHouseForm = 'literal-house-form',
  LiteralInStatement = 'literal-in-statement',
  LiteralIsName = 'literal-is-name',
  LiteralNotOwned = 'literal-not-owned',
  MarkerRestated = 'marker-restated',
  MarkerWithoutFixtures = 'marker-without-fixtures',
  Misplaced = 'misplaced',
  MissingField = 'missing-field',
  MissingSection = 'missing-section',
  NamesSpecificChapter = 'names-a-specific-chapter',
  NamesNothing = 'names-nothing',
  NearDuplicateUnlinked = 'near-duplicate-unlinked',
  NegativeFixtureMatched = 'negative-fixture-matched',
  NoBlankLine = 'no-blank-line',
  NoFrontMatter = 'no-front-matter',
  NotList = 'not-a-list',
  NotRecord = 'not-a-record',
  NotRuleFile = 'not-a-rule-file',
  OverrideBindsNothing = 'override-binds-nothing',
  OverrideNotLower = 'override-not-lower',
  OverrideWithoutReason = 'override-without-reason',
  ParameterCollision = 'parameter-collision',
  PartCycle = 'part-cycle',
  PartInInstanceUntested = 'part-in-instance-untested',
  PlacementUndecided = 'placement-undecided',
  PositiveFixtureMissed = 'positive-fixture-missed',
  PresetFileMisplaced = 'preset-file-misplaced',
  PresetReadsForeignMarker = 'preset-reads-foreign-marker',
  PresetReadsForeignParameter = 'preset-reads-foreign-parameter',
  ReadingNamesNoRole = 'reading-names-no-role',
  RecordFileMissing = 'record-file-missing',
  RecordMisplaced = 'record-misplaced',
  RecordUnused = 'record-unused',
  ReferenceCycle = 'reference-cycle',
  RefersOutsideScope = 'refers-outside-scope',
  RequiresCycle = 'requires-cycle',
  RequiresParent = 'requires-parent',
  RequiresRedundant = 'requires-redundant',
  RequiresUnmet = 'requires-unmet',
  RoleDiffers = 'role-differs',
  RuleIdInStatement = 'rule-id-in-statement',
  SetClash = 'set-clash',
  SetInNoPlace = 'set-in-no-place',
  SetWithoutEffect = 'set-without-effect',
  TermUnmarked = 'term-unmarked',
  TightensOutsideScope = 'tightens-outside-scope',
  UnknownFile = 'unknown-file',
  UnknownFolder = 'unknown-folder',
  Unreadable = 'unreadable',
  ValueMarksNothing = 'value-marks-nothing',
  ValueOfWrongType = 'value-of-wrong-type',
  ValueUnset = 'value-unset',
  WhenWider = 'when-wider',
  WithImplied = 'with-implied',
  WithNeedUnread = 'with-need-unread',
  WithNotNeeded = 'with-not-needed',
  WordNamesTwoConcepts = 'word-names-two-concepts',
  WordSenseToCheck = 'word-sense-to-check',
  WrongType = 'wrong-type',
}

/**
 * A law a record or a file breaks: `subject` names what breaks it, and `detail` the values that show how, each an id, a
 * path, a field, a number or a closed code (a `FindingReason`, a `YamlKind` or a `YamlRefusal`), never a sentence.
 */
interface Finding {
  readonly code: FindingCode;
  readonly detail: readonly string[];
  readonly family: LawFamily;
  readonly subject: string;
}

interface FindingAt {
  readonly detail: readonly string[];
  readonly subject: string;
}

const createFinding = (family: LawFamily, code: FindingCode, where: FindingAt): Finding => ({
  code,
  detail: where.detail,
  family,
  subject: where.subject,
});

// Why: a law that reaches one finding by two paths gives it once, since a book's findings are a set.
const listDistinctFindings = (findings: readonly Finding[]): readonly Finding[] => [
  ...new Map(
    findings.map((finding) => [
      JSON.stringify([
        finding.family,
        finding.code,
        finding.subject,
        finding.detail,
      ]),
      finding,
    ]),
  ).values(),
];

const SHOWN_LENGTH = 80;

// Why: a finding spells an id a record leaves unwritten as the reference checker does, by the empty text.
const ABSENT_ID = '';

const writeFindingId = (id: string | undefined): string => id ?? ABSENT_ID;

export type { Finding };
export {
  createFinding,
  FindingCode,
  LawFamily,
  listDistinctFindings,
  SHOWN_LENGTH,
  writeFindingId,
};
