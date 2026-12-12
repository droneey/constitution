import { describe, expect, it } from 'bun:test';

import {
  MarkerForm,
  writeVariable,
  YamlKind,
  YamlRefusal,
} from '../../../domain/document/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../domain/finding/value-objects';
import { RuleSection } from '../../../domain/rule/value-objects';
import { describeFinding } from '../finding.renderer';

describe('describeFinding', () => {
  it.each<{
    readonly code: FindingCode;
    readonly condition: string;
    readonly detail: readonly string[];
    readonly text: string;
  }>([
    {
      code: FindingCode.AboutNotKind,
      condition: 'when the finding is about-not-a-kind',
      detail: [
        'spoon',
        'tool',
      ],
      text: 'spoon: its subject `spoon` is no kind of `tool`, the concept its role plays',
    },
    {
      code: FindingCode.AboutNotRole,
      condition: 'when the finding is about-not-a-role',
      detail: [
        'holds',
        'cook',
      ],
      text: 'spoon: `cook` is no role of the fact type `holds`',
    },
    {
      code: FindingCode.AboutNotUsed,
      condition: 'when the finding is about-not-used',
      detail: [
        'spoon',
      ],
      text: 'spoon: no record the rule reads is a kind of its subject `spoon`',
    },
    {
      code: FindingCode.AdmittedIsKinWord,
      condition: 'when the finding is admitted-is-kin-word',
      detail: [
        'cutlery',
        'fork',
      ],
      text: 'spoon: its admitted word `cutlery` names `fork`, a wider or narrower concept',
    },
    {
      code: FindingCode.AdmittedWord,
      condition: 'when the finding is admitted-word',
      detail: [
        'scoop',
        'spoon',
      ],
      text: 'spoon: writes the admitted word `scoop` for `spoon`, not its term',
    },
    {
      code: FindingCode.AgainstTheChain,
      condition: 'when the finding is against-the-chain',
      detail: [
        'react',
      ],
      text: 'spoon: requires `react`, against the chain of layers',
    },
    {
      code: FindingCode.BackreferenceWithoutInstance,
      condition: 'when the finding is backreference-without-instance names a concept',
      detail: [
        'module',
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, a backreference has no instance to read: `module`',
    },
    {
      code: FindingCode.BackreferenceWithoutInstance,
      condition: 'when the finding is backreference-without-instance finds no instance',
      detail: [
        FindingReason.NoInstance,
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, a backreference has no instance to read: no place captures one',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when the finding is bad-value names no reason it knows',
      detail: [
        'level',
        'may',
      ],
      text: 'spoon: holds a bad value: `level`, `may`',
    },
    {
      code: FindingCode.BaseClash,
      condition: 'when the finding is base-clash',
      detail: [
        'core/presets/b.yaml',
        'indent',
      ],
      text: 'spoon: writes `indent` as `core/presets/b.yaml` does, and neither includes the other',
    },
    {
      code: FindingCode.BaseHoldsWhole,
      condition: 'when the finding is base-holds-whole',
      detail: [
        'ruff',
      ],
      text: 'spoon: the base of `ruff` holds no rule, so it has no `whole`',
    },
    {
      code: FindingCode.BaseLeafHeldByRule,
      condition: 'when the finding is base-leaf-held-by-rule',
      detail: [
        'a.toml:line-length',
        'max-lines',
      ],
      text: 'spoon: `a.toml:line-length` is written by the rule `max-lines` too',
    },
    {
      code: FindingCode.BaseLiteralIsName,
      condition: 'when the finding is base-literal-is-name',
      detail: [
        'test-word',
        'spec',
        'a.toml:pattern',
      ],
      text: 'spoon: `a.toml:pattern` writes `spec`, the name parameter `test-word` holds',
    },
    {
      code: FindingCode.BaseLiteralIsParameter,
      condition: 'when the finding is base-literal-is-parameter',
      detail: [
        'max-lines',
        '100',
        'a.toml:max',
      ],
      text: 'spoon: `a.toml:max` writes `100`, the value of parameter `max-lines`',
    },
    {
      code: FindingCode.BaseReadsRecord,
      condition: 'when the finding is base-reads-record',
      detail: [
        'parameter',
        'max-lines',
      ],
      text: 'spoon: the base reads the parameter `max-lines`, and a base reads no record',
    },
    {
      code: FindingCode.BoldNamesNothing,
      condition: 'when the finding is bold-names-nothing',
      detail: [
        'ladle',
      ],
      text: 'spoon: its bold `ladle` names no concept',
    },
    {
      code: FindingCode.BookFoundTwice,
      condition: 'when the finding is book-found-twice',
      detail: [
        'std',
        './node_modules/std',
        'std',
      ],
      text: 'spoon: the books its `books` names at `./node_modules/std`, `std` are one book, `std`, found twice',
    },
    {
      code: FindingCode.BookRecordMissing,
      condition: 'when the finding is book-record-missing',
      detail: [],
      text: 'spoon: the book holds no book.yaml',
    },
    {
      code: FindingCode.ChapterDiffers,
      condition: 'when the finding is chapter-differs',
      detail: [
        'std',
        'base',
      ],
      text: 'spoon: `std` places this chapter otherwise than `base` does',
    },
    {
      code: FindingCode.ChapterInCore,
      condition: 'when the finding is chapter-in-core',
      detail: [],
      text: 'spoon: core holds no chapter',
    },
    {
      code: FindingCode.ChapterRecordMissing,
      condition: 'when the finding is chapter-record-missing',
      detail: [
        'languages/@python',
      ],
      text: 'spoon: `languages/@python` holds no chapter.yaml',
    },
    {
      code: FindingCode.ConceptNotKind,
      condition: 'when the finding is concept-not-a-kind',
      detail: [
        'keep-it',
        'spoon',
        'fork',
      ],
      text: 'spoon: tightens `keep-it`, though its subject `spoon` is no kind of `fork`',
    },
    {
      code: FindingCode.CopyReadsRecord,
      condition: 'when the finding is copy-reads-record',
      detail: [
        './copied.toml',
        writeVariable('marker.x'),
      ],
      text: `spoon: the copied \`./copied.toml\` reads \`${writeVariable('marker.x')}\`, a record of the model`,
    },
    {
      code: FindingCode.Cycle,
      condition: 'when the finding is cycle',
      detail: [
        'keep-it',
      ],
      text: 'spoon: tightens `keep-it`, which tightens it back',
    },
    {
      code: FindingCode.DefinitionHoldsDefault,
      condition: 'when the finding is definition-holds-a-default',
      detail: [
        '100',
      ],
      text: "spoon: its definition holds `100`, a parameter's default",
    },
    {
      code: FindingCode.DefinitionNamesNothing,
      condition: 'when the finding is definition-names-nothing',
      detail: [
        'ladle',
      ],
      text: 'spoon: its definition marks `ladle`, which names no concept',
    },
    {
      code: FindingCode.DuplicateId,
      condition: 'when the finding is duplicate-id',
      detail: [
        'platforms/@python',
        'languages/@python',
      ],
      text: 'spoon: the id is written again, at `platforms/@python`, `languages/@python`',
    },
    {
      code: FindingCode.EmptySection,
      condition: 'when the finding is empty-section',
      detail: [
        RuleSection.Examples,
      ],
      text: 'spoon: its `## Examples` is empty',
    },
    {
      code: FindingCode.EntryLiteralIsParameter,
      condition: 'when the finding is entry-literal-is-parameter',
      detail: [
        'max-lines',
        '100',
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, its entry writes `100`, the value of parameter `max-lines`',
    },
    {
      code: FindingCode.EntryLiteralIsPlace,
      condition: 'when the finding is entry-literal-is-place',
      detail: [
        'module',
        'src/',
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, its entry writes `src/`, the place of `module`',
    },
    {
      code: FindingCode.EntryOutsideScope,
      condition: 'when the finding is entry-outside-scope',
      detail: [
        'base/r-arch-b',
        'base/core:architecture',
      ],
      text: 'spoon: its entry of `base/r-arch-b` names a rule of `base/core:architecture`, outside what the book requires',
    },
    {
      code: FindingCode.EventInCore,
      condition: 'when the finding is event-in-core',
      detail: [
        'commit',
      ],
      text: 'spoon: an event marker of `commit` lies in core',
    },
    {
      code: FindingCode.ExtraField,
      condition: 'when the finding is extra-field',
      detail: [
        'colour',
      ],
      text: 'spoon: `colour` is no field of the record',
    },
    {
      code: FindingCode.FactTypeDiffers,
      condition: 'when the finding is fact-type-differs',
      detail: [
        'keep-it',
        'holds',
        'uses',
      ],
      text: 'spoon: tightens `keep-it`, a rule of the fact type `uses`, not `holds`',
    },
    {
      code: FindingCode.FixtureNotRun,
      condition: 'when the finding is fixture-not-run',
      detail: [
        'spoon.path',
        'pos[1]',
      ],
      text: 'spoon: the fixture `pos[1]` of `spoon.path` never ran',
    },
    {
      code: FindingCode.FormatUnknown,
      condition: 'when the finding is format-unknown',
      detail: [
        'makefile',
        YamlKind.Map,
      ],
      text: 'spoon: `makefile` holds a map under a name with no extension the program writes; tag a map with its format (!json, !ini), or write lines or !copy',
    },
    {
      code: FindingCode.FormatUnknown,
      condition: 'when the finding is format-unknown of a kind it does not know',
      detail: [
        'makefile',
        'other',
      ],
      text: 'spoon: `makefile` holds `other` under a name with no extension the program writes; tag a map with its format (!json, !ini), or write lines or !copy',
    },
    {
      code: FindingCode.GenusCycle,
      condition: 'when the finding is genus-cycle',
      detail: [
        'cutlery',
      ],
      text: 'spoon: its genus `cutlery` is, through its genera, a kind of it',
    },
    {
      code: FindingCode.GrammarMissing,
      condition: 'when the finding is grammar-missing',
      detail: [
        'spoon.ts',
        'typescript',
      ],
      text: 'spoon: `spoon.ts` reads the grammar `typescript`, which is not installed',
    },
    {
      code: FindingCode.HostMarksNoFile,
      condition: 'when the finding is host-marks-no-file',
      detail: [
        'code',
      ],
      text: 'spoon: its host `code` marks no file',
    },
    {
      code: FindingCode.JoinEmpty,
      condition: 'when the finding is join-empty',
      detail: [
        'module',
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, the place `module` joins nothing',
    },
    {
      code: FindingCode.JoinUnwritable,
      condition: 'when the finding is join-unwritable',
      detail: [
        'module',
        'plain',
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, no regex writes the place of `module` by `plain`',
    },
    {
      code: FindingCode.JoinUnwritable,
      condition: 'when the finding is join-unwritable by its instance',
      detail: [
        'module',
        FindingReason.Instance,
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, no regex writes the place of `module` by its instance',
    },
    {
      code: FindingCode.JoinUnwritable,
      condition: 'when the finding is join-unwritable by a split that leaks',
      detail: [
        'module',
        FindingReason.Leak,
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, the split of `module` leaks: a list misses a `!` glob of the split or holds a glob after a `!`',
    },
    {
      code: FindingCode.JoinUnwritable,
      condition: 'when the finding is join-unwritable by a partial split',
      detail: [
        'module',
        FindingReason.Partial,
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, the split of `module` writes one form without the other, or both in one list',
    },
    {
      code: FindingCode.JoinUnwritable,
      condition: 'when the finding is join-unwritable by a mixed split',
      detail: [
        '!gen/**',
        FindingReason.Mixed,
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, `!gen/**` starts with `!` beside a split, whose tool reads it as a name',
    },
    {
      code: FindingCode.LayoutRestated,
      condition: 'when the finding is layout-restated in a pattern',
      detail: [
        'marker',
        'presets.gen',
        FindingReason.Pattern,
      ],
      text: `spoon: the marker writes the presets' layout as text, \`presets.gen\`, in its pattern; write ${writeVariable('constitution.presets')}`,
    },
    {
      code: FindingCode.LayoutRestated,
      condition: 'when the finding is layout-restated in a positive fixture',
      detail: [
        'marker',
        'presets.gen/a',
        FindingReason.PosFixture,
      ],
      text: `spoon: the marker writes the presets' layout as text, \`presets.gen/a\`, in a positive fixture; write ${writeVariable('constitution.presets')}`,
    },
    {
      code: FindingCode.LayoutRestated,
      condition: 'when the finding is layout-restated in a negative fixture',
      detail: [
        'marker',
        'presets.gen/b',
        FindingReason.NegFixture,
      ],
      text: `spoon: the marker writes the presets' layout as text, \`presets.gen/b\`, in a negative fixture; write ${writeVariable('constitution.presets')}`,
    },
    {
      code: FindingCode.LeafClash,
      condition: 'when the finding is leaf-clash',
      detail: [
        'keep-short',
        'indent',
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, writes `indent` as `keep-short` does, and neither holds the leaf',
    },
    {
      code: FindingCode.LevelWeaker,
      condition: 'when the finding is level-weaker',
      detail: [
        'keep-it',
      ],
      text: 'spoon: tightens `keep-it` at a weaker level',
    },
    {
      code: FindingCode.LiteralHouseForm,
      condition: 'when the finding is literal-house-form',
      detail: [
        'test-word',
        'Spec',
      ],
      text: 'spoon: writes `Spec` in the house form of parameter `test-word`',
    },
    {
      code: FindingCode.LiteralInStatement,
      condition: 'when the finding is literal-in-statement',
      detail: [
        'max-lines',
        '100',
      ],
      text: 'spoon: its statement writes `100`, the value of parameter `max-lines`',
    },
    {
      code: FindingCode.LiteralIsName,
      condition: 'when the finding is literal-is-name',
      detail: [
        'test-word',
        'spec',
      ],
      text: 'spoon: writes `spec`, the name parameter `test-word` holds',
    },
    {
      code: FindingCode.LiteralNotOwned,
      condition: 'when the finding is literal-not-owned',
      detail: [
        'src/',
        'core,python',
      ],
      text: 'spoon: writes `src/`, which markers of core,python mark',
    },
    {
      code: FindingCode.MarkerRestated,
      condition: 'when the finding is marker-restated',
      detail: [
        'fork.path',
      ],
      text: 'spoon: restates the marker `fork.path`',
    },
    {
      code: FindingCode.MarkerWithoutFixtures,
      condition: 'when the finding is marker-without-fixtures',
      detail: [
        'spoon.path',
        'pos',
      ],
      text: 'spoon: `spoon.path` has no `pos` fixture',
    },
    {
      code: FindingCode.Misplaced,
      condition: 'when the finding is misplaced',
      detail: [
        'rule',
        'python',
        'core',
      ],
      text: 'spoon: lies outside its place: `rule`, `python`, `core`',
    },
    {
      code: FindingCode.MissingField,
      condition: 'when the finding is missing-field of one field',
      detail: [
        'id',
      ],
      text: 'spoon: misses the field `id`',
    },
    {
      code: FindingCode.MissingField,
      condition: 'when the finding is missing-field of a choice of fields',
      detail: [
        MarkerForm.Glob,
        MarkerForm.Regex,
        MarkerForm.TreeSitter,
        MarkerForm.Event,
      ],
      text: 'spoon: writes none of `glob`, `regex`, `tree-sitter`, `event`',
    },
    {
      code: FindingCode.MissingSection,
      condition: 'when the finding is missing-section',
      detail: [
        RuleSection.Why,
      ],
      text: 'spoon: misses its `## Why`',
    },
    {
      code: FindingCode.NamesSpecificChapter,
      condition: 'when the finding is names-a-specific-chapter',
      detail: [
        'react',
        'with',
      ],
      text: 'spoon: its `with` names the specific chapter `react`',
    },
    {
      code: FindingCode.NamesNothing,
      condition: 'when the finding is names-nothing',
      detail: [
        'rule',
        'about',
        'ladle',
      ],
      text: "spoon: the rule's `about` names `ladle`, which is nothing",
    },
    {
      code: FindingCode.NearDuplicateUnlinked,
      condition: 'when the finding is near-duplicate-unlinked',
      detail: [
        'keep-it-short',
      ],
      text: 'spoon: nearly restates `keep-it-short`, and neither names the other',
    },
    {
      code: FindingCode.NegativeFixtureMatched,
      condition: 'when the finding is negative-fixture-matched',
      detail: [
        'spoon.path',
        '2',
      ],
      text: 'spoon: `spoon.path` marks its negative fixture 2',
    },
    {
      code: FindingCode.NoBlankLine,
      condition: 'when the finding is no-blank-line',
      detail: [],
      text: 'spoon: no blank line follows the front matter',
    },
    {
      code: FindingCode.NoFrontMatter,
      condition: 'when the finding is no-front-matter',
      detail: [],
      text: 'spoon: the rule file holds no front matter',
    },
    {
      code: FindingCode.NotList,
      condition: 'when the finding is not-a-list',
      detail: [
        YamlKind.Map,
      ],
      text: 'spoon: is a map, not a list',
    },
    {
      code: FindingCode.NotRecord,
      condition: 'when the finding is not-a-record of a tagged node',
      detail: [
        YamlKind.Tagged,
        'regex',
      ],
      text: 'spoon: is a tagged node `!regex`, not a map',
    },
    {
      code: FindingCode.NotRuleFile,
      condition: 'when the finding is not-a-rule-file',
      detail: [],
      text: 'spoon: a rules folder holds only rule files',
    },
    {
      code: FindingCode.OverrideBindsNothing,
      condition: 'when the finding is override-binds-nothing',
      detail: [
        'std/keep-it',
      ],
      text: 'spoon: its override of `std/keep-it` binds no rule',
    },
    {
      code: FindingCode.OverrideInOffChapter,
      condition: 'when the finding is override-in-off-chapter',
      detail: [
        'std/keep-it',
      ],
      text: 'spoon: its override of `std/keep-it` lies in a chapter it turns off',
    },
    {
      code: FindingCode.OverrideNotLower,
      condition: 'when the finding is override-not-lower to a level',
      detail: [
        'std/keep-it',
        'should',
      ],
      text: 'spoon: its override of `std/keep-it` to `should` lowers nothing',
    },
    {
      code: FindingCode.OverrideNotLower,
      condition: 'when the finding is override-not-lower of no level',
      detail: [
        'std/keep-it',
      ],
      text: 'spoon: its override of `std/keep-it` names no level',
    },
    {
      code: FindingCode.OverrideWithoutReason,
      condition: 'when the finding is override-without-reason',
      detail: [
        'std/keep-it',
      ],
      text: 'spoon: its override of `std/keep-it` gives no reason',
    },
    {
      code: FindingCode.ParameterCollision,
      condition: 'when the finding is parameter-collision',
      detail: [
        'test-word',
        'spec',
        'src/',
      ],
      text: 'spoon: writes `spec` at `src/`, as parameter `test-word` does',
    },
    {
      code: FindingCode.ParameterOutsideCode,
      condition: 'when the finding is parameter-outside-code',
      detail: [
        'max-lines',
      ],
      text: 'spoon: its statement reads parameter `max-lines` outside a code span',
    },
    {
      code: FindingCode.PartCycle,
      condition: 'when the finding is part-cycle',
      detail: [
        'drawer',
      ],
      text: 'spoon: is part of `drawer`, which is part of it',
    },
    {
      code: FindingCode.PartInInstanceUntested,
      condition: 'when the finding is part-in-instance-untested',
      detail: [
        'module',
        'file',
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, no fixture tests `file` within an instance of `module`',
    },
    {
      code: FindingCode.PlacementUndecided,
      condition: 'when the finding is placement-undecided',
      detail: [
        'python',
        'ruby',
      ],
      text: 'spoon: its place is undecided between `python`, `ruby`',
    },
    {
      code: FindingCode.PositiveFixtureMissed,
      condition: 'when the finding is positive-fixture-missed',
      detail: [
        'spoon.path',
        '1',
      ],
      text: 'spoon: `spoon.path` misses its positive fixture 1',
    },
    {
      code: FindingCode.PresetFileMisplaced,
      condition: 'when the finding is preset-file-misplaced',
      detail: [
        'keep-it',
        `${writeVariable('constitution.presets')}/ruff/a.toml`,
      ],
      text: `spoon: \`keep-it\` writes \`${writeVariable('constitution.presets')}/ruff/a.toml\` in another chapter's presets folder`,
    },
    {
      code: FindingCode.PresetReadsForeignMarker,
      condition: 'when the finding is preset-reads-foreign-marker',
      detail: [
        'module',
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, reads the marker of `module`, which the rule never names',
    },
    {
      code: FindingCode.PresetReadsForeignParameter,
      condition: 'when the finding is preset-reads-foreign-parameter',
      detail: [
        'max-lines',
        'core/presets/tool.yaml',
      ],
      text: 'spoon: in `core/presets/tool.yaml`, reads parameter `max-lines`, which the rule never reads',
    },
    {
      code: FindingCode.ReadingNamesNoRole,
      condition: 'when the finding is reading-names-no-role',
      detail: [
        'cook',
      ],
      text: 'spoon: its reading names `cook`, no role of it',
    },
    {
      code: FindingCode.RecordFileMissing,
      condition: 'when the finding is record-file-missing',
      detail: [
        'markers.yaml',
      ],
      text: 'spoon: holds no `markers.yaml`',
    },
    {
      code: FindingCode.RecordMisplaced,
      condition: 'when the finding is record-misplaced in a slice',
      detail: [
        'keep-it',
        '_code',
      ],
      text: 'spoon: `keep-it` lies outside `_code`, where it belongs',
    },
    {
      code: FindingCode.RecordMisplaced,
      condition: 'when the finding is record-misplaced at the chapter level',
      detail: [
        'keep-it',
        FindingReason.ChapterLevel,
      ],
      text: 'spoon: `keep-it` lies outside the chapter level, where it belongs',
    },
    {
      code: FindingCode.RecordUnused,
      condition: 'when the finding is record-unused',
      detail: [
        'concept',
      ],
      text: 'spoon: no record reads this concept',
    },
    {
      code: FindingCode.ReferenceCycle,
      condition: 'when the finding is reference-cycle',
      detail: [
        'module',
      ],
      text: 'spoon: its references lead back to the place of `module`',
    },
    {
      code: FindingCode.RefersOutsideScope,
      condition: 'when the finding is refers-outside-scope',
      detail: [
        'kind-of',
        'component',
        'react',
      ],
      text: 'spoon: its `kind-of` names `component`, whose `react` is outside its scope',
    },
    {
      code: FindingCode.RequiresCycle,
      condition: 'when the finding is requires-cycle',
      detail: [
        'react',
      ],
      text: 'spoon: requires `react`, which requires it',
    },
    {
      code: FindingCode.RequiresParent,
      condition: 'when the finding is requires-parent',
      detail: [
        'javascript',
      ],
      text: 'spoon: requires `javascript`, its own parent',
    },
    {
      code: FindingCode.RequiresRedundant,
      condition: 'when the finding is requires-redundant',
      detail: [
        'javascript',
        'typescript',
      ],
      text: 'spoon: requires `javascript`, which `typescript` requires already',
    },
    {
      code: FindingCode.RequiresUnmet,
      condition: 'when the finding is requires-unmet',
      detail: [
        'react',
        'typescript',
      ],
      text: 'spoon: `react` requires `typescript`, which it does not hold',
    },
    {
      code: FindingCode.RoleDiffers,
      condition: 'when the finding is role-differs',
      detail: [
        'keep-it',
        'tool',
        'holder',
      ],
      text: 'spoon: tightens `keep-it`, a rule of the role `holder`, not `tool`',
    },
    {
      code: FindingCode.RuleIdInStatement,
      condition: 'when the finding is rule-id-in-statement',
      detail: [
        'keep-it',
      ],
      text: 'spoon: its statement names the rule `keep-it` by its id',
    },
    {
      code: FindingCode.SetClash,
      condition: 'when the finding is set-clash',
      detail: [
        'd-app',
      ],
      text: 'spoon: `d-app` takes two values of it, neither outranking the other',
    },
    {
      code: FindingCode.SetInNoPlace,
      condition: 'when the finding is set-in-no-place',
      detail: [
        'max-lines',
        'module',
      ],
      text: 'spoon: sets `max-lines` in the place of `module`, which marks no file',
    },
    {
      code: FindingCode.SetWithoutEffect,
      condition: 'when the finding is set-without-effect beside the default',
      detail: [
        'max-lines',
        FindingReason.Default,
      ],
      text: 'spoon: its value of `max-lines` adds nothing to the default',
    },
    {
      code: FindingCode.SetWithoutEffect,
      condition: 'when the finding is set-without-effect beside the values it is weighed against',
      detail: [
        'ignored',
        FindingReason.Default,
        'core',
      ],
      text: 'spoon: its value of `ignored` adds nothing to the default and `core`',
    },
    {
      code: FindingCode.TermUnmarked,
      condition: 'when the finding is term-unmarked',
      detail: [
        'spoon',
      ],
      text: 'spoon: writes the term `spoon` unmarked',
    },
    {
      code: FindingCode.TightensOutsideScope,
      condition: 'when the finding is tightens-outside-scope',
      detail: [
        'keep-it',
        'python:code',
      ],
      text: 'spoon: tightens `keep-it`, whose `python:code` is outside its scope',
    },
    {
      code: FindingCode.UnknownFile,
      condition: 'when the finding is unknown-file names no reason it knows',
      detail: [
        'other',
      ],
      text: 'spoon: an unknown file',
    },
    {
      code: FindingCode.UnknownFolder,
      condition: 'when the finding is unknown-folder names no reason it knows',
      detail: [],
      text: 'spoon: an unknown folder',
    },
    {
      code: FindingCode.Unreadable,
      condition: 'when the finding is unreadable at a place',
      detail: [
        YamlRefusal.Unparsable,
        '2',
        '5',
      ],
      text: 'spoon: cannot be read, since it is no YAML, at line 2, column 5',
    },
    {
      code: FindingCode.Unreadable,
      condition: 'when the finding is unreadable at no place',
      detail: [
        YamlRefusal.TooDeep,
      ],
      text: 'spoon: cannot be read, since it nests too deep',
    },
    {
      code: FindingCode.Unreadable,
      condition: 'when the finding is unreadable for a cause it does not know',
      detail: [
        'other',
      ],
      text: 'spoon: cannot be read, since `other`',
    },
    {
      code: FindingCode.ValueMarksNothing,
      condition: 'when the finding is value-marks-nothing',
      detail: [
        'ext-word',
        'spoon.path',
      ],
      text: 'spoon: its value of `ext-word` leaves `spoon.path` marking nothing',
    },
    {
      code: FindingCode.ValueOfWrongType,
      condition: 'when the finding is value-of-wrong-type of the default',
      detail: [
        FindingReason.Default,
      ],
      text: "spoon: the default is not of the parameter's type",
    },
    {
      code: FindingCode.ValueOfWrongType,
      condition: 'when the finding is value-of-wrong-type of a set value',
      detail: [
        FindingReason.Set,
        'python',
      ],
      text: "spoon: the value `python` sets is not of the parameter's type",
    },
    {
      code: FindingCode.ValueUnset,
      condition: 'when the finding is value-unset',
      detail: [
        'keep-it',
        'max-lines',
      ],
      text: 'spoon: `keep-it` reads parameter `max-lines`, which nothing sets',
    },
    {
      code: FindingCode.WhenWider,
      condition: 'when the finding is when-wider',
      detail: [
        'keep-it',
        'react',
      ],
      text: 'spoon: tightens `keep-it` where `react` widens its conditions',
    },
    {
      code: FindingCode.WithImplied,
      condition: 'when the finding is with-implied',
      detail: [
        'react',
        'javascript',
      ],
      text: 'spoon: its `with` names a chapter another one implies: `react`, `javascript`',
    },
    {
      code: FindingCode.WithNeedUnread,
      condition: 'when the finding is with-need-unread',
      detail: [
        'react',
      ],
      text: 'spoon: needs `react`, and nothing reads it',
    },
    {
      code: FindingCode.WithNotNeeded,
      condition: 'when the finding is with-not-needed',
      detail: [
        'react',
      ],
      text: 'spoon: its `with` names `react`, which it does not need',
    },
    {
      code: FindingCode.WordNamesTwoConcepts,
      condition: 'when the finding is word-names-two-concepts',
      detail: [
        'spoon',
        'scoop',
      ],
      text: 'spoon: the word names both `spoon` and `scoop`',
    },
    {
      code: FindingCode.WordSenseToCheck,
      condition: 'when the finding is word-sense-to-check',
      detail: [
        'spoon',
      ],
      text: 'spoon: check the sense in which it writes `spoon`',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when the finding is wrong-type names no reason it knows',
      detail: [
        'about',
      ],
      text: 'spoon: holds a value of the wrong type: `about`',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when about expected leads WrongType',
      detail: [
        FindingReason.AboutExpected,
        'about',
      ],
      text: 'spoon: `about` is `{ role, concept }`',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when boolean expected leads WrongType',
      detail: [
        FindingReason.BooleanExpected,
        'whole',
      ],
      text: 'spoon: `whole` is true or false',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when book part expected leads WrongType',
      detail: [
        FindingReason.BookPartExpected,
        'requires[2]',
      ],
      text: 'spoon: `requires[2]` is `<book>` or `<book>:<slice>`',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when brace in glob leads BadValue',
      detail: [
        FindingReason.BraceInGlob,
        MarkerForm.Glob,
      ],
      text: 'spoon: `glob` holds no braces; write each alternative as its own glob',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when chapter as key leads BadValue',
      detail: [
        FindingReason.ChapterAsKey,
        'python',
      ],
      text: 'spoon: `python` is a chapter, and a chapter is a condition: write it in `with`',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when chapter id expected leads WrongType',
      detail: [
        FindingReason.ChapterIdExpected,
        'with[2]',
      ],
      text: "spoon: `with[2]` is a chapter's id",
    },
    {
      code: FindingCode.WrongType,
      condition: 'when chapters expected leads WrongType',
      detail: [
        FindingReason.ChaptersExpected,
        'with',
      ],
      text: 'spoon: `with` is a list of chapters',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when concepts expected leads WrongType',
      detail: [
        FindingReason.ConceptsExpected,
        'sets.max-lines.in',
      ],
      text: 'spoon: `sets.max-lines.in` is a list of concepts, [] for the whole unit',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when copy not whole leads BadValue',
      detail: [
        FindingReason.CopyNotWhole,
      ],
      text: "spoon: a `!copy` is a file key's whole value",
    },
    {
      code: FindingCode.WrongType,
      condition: 'when copy path expected leads WrongType',
      detail: [
        FindingReason.CopyPathExpected,
      ],
      text: 'spoon: a `!copy` holds a path, relative to the preset file',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when copy path reads variable leads BadValue',
      detail: [
        FindingReason.CopyPathReadsVariable,
        `${writeVariable('constitution.presets')}/x`,
      ],
      text: `spoon: \`!copy ${writeVariable('constitution.presets')}/x\` names a file of the entry's book relative to the preset file, and its path reads no variable`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when copy target missing leads BadValue',
      detail: [
        FindingReason.CopyTargetMissing,
        'copied/missing.txt',
      ],
      text: 'spoon: `!copy copied/missing.txt` names no file of the book',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when core requires leads BadValue',
      detail: [
        FindingReason.CoreRequires,
        'requires',
      ],
      text: "spoon: core's `requires` is empty, since core requires nothing",
    },
    {
      code: FindingCode.WrongType,
      condition: 'when entries expected leads WrongType',
      detail: [
        FindingReason.EntriesExpected,
        'core/presets/tool.yaml',
      ],
      text: 'spoon: its value in `core/presets/tool.yaml` is a list of entries',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when entry expected leads WrongType',
      detail: [
        FindingReason.EntryExpected,
        'core/presets/tool.yaml',
      ],
      text: 'spoon: each entry in `core/presets/tool.yaml` is a map',
    },
    {
      code: FindingCode.UnknownFile,
      condition: 'when file not copied leads UnknownFile',
      detail: [
        FindingReason.FileNotCopied,
      ],
      text: 'spoon: no entry copies this file',
    },
    {
      code: FindingCode.UnknownFile,
      condition: 'when file outside layout leads UnknownFile',
      detail: [
        FindingReason.FileOutsideLayout,
      ],
      text: 'spoon: no file of a book lies here',
    },
    {
      code: FindingCode.UnknownFolder,
      condition: 'when folder in slice leads UnknownFolder',
      detail: [
        FindingReason.FolderInSlice,
      ],
      text: 'spoon: a slice holds only `rules/` and `presets/`',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when format tag not whole leads BadValue',
      detail: [
        FindingReason.FormatTagNotWhole,
        'json',
      ],
      text: "spoon: the format tag `!json` is a file key's whole value",
    },
    {
      code: FindingCode.BadValue,
      condition: 'when forms many leads BadValue',
      detail: [
        FindingReason.FormsMany,
        MarkerForm.Glob,
        MarkerForm.Event,
      ],
      text: 'spoon: a marker has one form, not `glob`, `event`',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when glob expected leads BadValue',
      detail: [
        FindingReason.GlobExpected,
        'exclude[1]',
      ],
      text: 'spoon: `exclude[1]` is a glob',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when glob reads no atom leads BadValue',
      detail: [
        FindingReason.GlobReadsNoAtom,
        MarkerForm.Glob,
        'ext-word',
      ],
      text: 'spoon: `glob` reads `ext-word`, whose value is no atom of a glob',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when glob reads other leads BadValue',
      detail: [
        FindingReason.GlobReadsOther,
        MarkerForm.Glob,
        writeVariable('env.HOME'),
      ],
      text: `spoon: an item of \`glob\` reads only parameters, markers and presets, not \`${writeVariable('env.HOME')}\``,
    },
    {
      code: FindingCode.WrongType,
      condition: 'when globs expected leads WrongType',
      detail: [
        FindingReason.GlobsExpected,
        MarkerForm.Glob,
      ],
      text: 'spoon: `glob` is a list of globs, `!` before one that excludes',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when gone folders leads BadValue',
      detail: [
        FindingReason.GoneFolders,
        writeVariable('unit.depth'),
      ],
      text: `spoon: \`${writeVariable('unit.depth')}\` is gone; a unit's place among folders is a marker's (${writeVariable('marker.<concept>')}), or review's`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when gone is root leads BadValue',
      detail: [
        FindingReason.GoneIsRoot,
        writeVariable('workspace.isRoot'),
      ],
      text: `spoon: \`${writeVariable('workspace.isRoot')}\` is gone; a setting for a unit that holds others is a plain key whose value reads ${writeVariable('unit.members')}`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when gone members leads BadValue',
      detail: [
        FindingReason.GoneMembers,
        writeVariable('workspace.members'),
      ],
      text: `spoon: \`${writeVariable('workspace.members')}\` is gone; write ${writeVariable('unit.members')}, a whole list item`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when gone namespace leads BadValue',
      detail: [
        FindingReason.GoneNamespace,
        writeVariable('workspace.other'),
      ],
      text: `spoon: \`${writeVariable('workspace.other')}\` is gone; a condition is \`with\`, and a file's unit a start (${writeVariable('unit.top')}/, ${writeVariable('unit.leaf')}/)`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when gone run leads BadValue',
      detail: [
        FindingReason.GoneRun,
        writeVariable('constitution.run'),
      ],
      text: `spoon: \`${writeVariable('constitution.run')}\` is gone: the Constitution does not run a unit's checks`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when gone top leads BadValue',
      detail: [
        FindingReason.GoneTop,
        writeVariable('file.isTop'),
      ],
      text: `spoon: \`${writeVariable('file.isTop')}\` is gone; write the file key as ${writeVariable('unit.top')}/<path>`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when gone value leads BadValue',
      detail: [
        FindingReason.GoneValue,
        writeVariable('package.name'),
      ],
      text: `spoon: \`${writeVariable('package.name')}\` is gone`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when guard folders leads BadValue',
      detail: [
        FindingReason.GuardFolders,
        'a.json ? x',
        'a.json',
      ],
      text: `spoon: \`a.json ? x\`: a \`?\` guard is gone, and \`with\` is the only condition; a unit's place among folders is a marker's (${writeVariable('marker.<concept>')}), or review's`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when guard in key leads BadValue',
      detail: [
        FindingReason.GuardInKey,
        'k ? c',
      ],
      text: 'spoon: `k ? c`: a `?` guard is gone, and `with` is the only condition',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when guard leaf leads BadValue',
      detail: [
        FindingReason.GuardLeaf,
        'a.json ? x',
        'a.json',
      ],
      text: `spoon: \`a.json ? x\`: a \`?\` guard is gone, and \`with\` is the only condition; write ${writeVariable('unit.leaf')}/a.json`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when guard members leads BadValue',
      detail: [
        FindingReason.GuardMembers,
        'a.json ? x',
        'a.json',
      ],
      text: `spoon: \`a.json ? x\`: a \`?\` guard is gone, and \`with\` is the only condition; write a.json, a plain key whose value reads ${writeVariable('unit.members')}`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when guard top leads BadValue',
      detail: [
        FindingReason.GuardTop,
        'a.json ? x',
        'a.json',
      ],
      text: `spoon: \`a.json ? x\`: a \`?\` guard is gone, and \`with\` is the only condition; write ${writeVariable('unit.top')}/a.json`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when guard with leads BadValue',
      detail: [
        FindingReason.GuardWith,
        'a.json ? x',
        'a.json',
      ],
      text: `spoon: \`a.json ? x\`: a \`?\` guard is gone, and \`with\` is the only condition; a unit start (${writeVariable('unit.top')}/, ${writeVariable('unit.leaf')}/) says where a file lies`,
    },
    {
      code: FindingCode.WrongType,
      condition: 'when list expected leads WrongType',
      detail: [
        FindingReason.ListExpected,
        'requires',
      ],
      text: 'spoon: `requires` is a list ([] when empty)',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when map expected leads WrongType',
      detail: [
        FindingReason.MapExpected,
        'sets',
      ],
      text: 'spoon: `sets` is a map ({} when empty)',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when a unit list in a file key leads BadValue',
      detail: [
        FindingReason.UnitListInFileKey,
        writeVariable('unit.members'),
        writeVariable('unit.members'),
      ],
      text: `spoon: \`${writeVariable('unit.members')}\`: ${writeVariable('unit.members')} is only a whole list item, never a file key`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when a unit list in a scalar leads BadValue',
      detail: [
        FindingReason.UnitListInScalar,
        writeVariable('unit.members'),
        writeVariable('unit.members'),
      ],
      text: `spoon: \`${writeVariable('unit.members')}\`: ${writeVariable('unit.members')} is only a whole list item, never a scalar value`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when a unit list in a setting key leads BadValue',
      detail: [
        FindingReason.UnitListInSettingKey,
        writeVariable('unit.exclude'),
        writeVariable('unit.exclude'),
      ],
      text: `spoon: \`${writeVariable('unit.exclude')}\`: ${writeVariable('unit.exclude')} is only a whole list item, never a setting key`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when a unit list twice leads BadValue',
      detail: [
        FindingReason.UnitListTwice,
        writeVariable('unit.members'),
        writeVariable('unit.members'),
      ],
      text: `spoon: \`${writeVariable('unit.members')}\`: ${writeVariable('unit.members')} is written once in an item`,
    },
    {
      code: FindingCode.UnknownFolder,
      condition: 'when not chapter leads UnknownFolder',
      detail: [
        FindingReason.NotChapter,
      ],
      text: 'spoon: a layer holds only chapters, each folder named `@<chapter>`',
    },
    {
      code: FindingCode.UnknownFolder,
      condition: 'when not chapter or slice leads UnknownFolder',
      detail: [
        FindingReason.NotChapterOrSlice,
      ],
      text: 'spoon: a chapter level holds only chapters (`@`) and slices (`_`)',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when not generator value leads BadValue',
      detail: [
        FindingReason.NotGeneratorValue,
        writeVariable('constitution.nope'),
      ],
      text: `spoon: \`${writeVariable('constitution.nope')}\` is no value the generator writes`,
    },
    {
      code: FindingCode.UnknownFolder,
      condition: 'when not layer leads UnknownFolder',
      detail: [
        FindingReason.NotLayer,
      ],
      text: 'spoon: a folder that holds a chapter is a layer',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when override expected leads WrongType',
      detail: [
        FindingReason.OverrideExpected,
        'overrides[1]',
      ],
      text: 'spoon: `overrides[1]` is `{ rule | chapter, level, reason }`',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when override not qualified leads BadValue',
      detail: [
        FindingReason.OverrideNotQualified,
        'overrides',
        'keep-short',
      ],
      text: 'spoon: `overrides` names `keep-short` bare; write `<book>/<rule id>` or `<book>/<chapter>`',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when preset map expected leads WrongType',
      detail: [
        FindingReason.PresetMapExpected,
      ],
      text: 'spoon: a preset file is a map from a rule id, or `*`, to a list of entries',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when query expected leads WrongType',
      detail: [
        FindingReason.QueryExpected,
        MarkerForm.TreeSitter,
      ],
      text: 'spoon: `tree-sitter` is `{ grammars: [<grammar>, …], query: <query> }`',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when question mark in file key leads BadValue',
      detail: [
        FindingReason.QuestionMarkInFileKey,
        'a?b.json',
      ],
      text: 'spoon: `a?b.json` holds a `?`, and a file key is a path',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when negation in exclude leads BadValue',
      detail: [
        FindingReason.NegationInExclude,
        'exclude[1]',
      ],
      text: 'spoon: a glob of `exclude[1]` only leaves a path out, so it never starts with `!`',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when reference in exclude leads BadValue',
      detail: [
        FindingReason.ReferenceInExclude,
        'exclude[1]',
      ],
      text: 'spoon: a glob of `exclude[1]` holds no reference to a marker',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when reference not whole leads BadValue',
      detail: [
        FindingReason.ReferenceNotWhole,
        MarkerForm.Glob,
      ],
      text: 'spoon: in `glob`, a reference to a marker is a whole item, never part of a glob',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when a part of a place that is no whole item leads BadValue',
      detail: [
        FindingReason.SplitNotWhole,
        `!${writeVariable('marker.code.include')}`,
      ],
      text: `spoon: \`!${writeVariable('marker.code.include')}\`: ${writeVariable('marker.<concept>.include')} and ${writeVariable('marker.<concept>.exclude')} are only a whole list item`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when an unknown part of a place leads BadValue',
      detail: [
        FindingReason.SplitPartUnknown,
        writeVariable('marker.code.other'),
      ],
      text: `spoon: \`${writeVariable('marker.code.other')}\` is no part of a place; the parts are ${writeVariable('marker.<concept>.include')} and ${writeVariable('marker.<concept>.exclude')}`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when regex outside core leads BadValue',
      detail: [
        FindingReason.RegexOutsideCore,
        MarkerForm.Regex,
        '(?i)',
        '*+',
      ],
      text: 'spoon: `regex` holds a construct outside the core all engines share: `(?i)`, `*+`',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when regex place expected leads WrongType',
      detail: [
        FindingReason.RegexPlaceExpected,
        '!regex',
      ],
      text: `spoon: \`!regex\` is '${writeVariable('marker.<concept>')}', '${writeVariable('marker.<whole>')}/${writeVariable('marker.<part>')}', a list of them, '${writeVariable('unit.exclude')}', or a text that reads a parameter and no place`,
    },
    {
      code: FindingCode.WrongType,
      condition: 'when role expected leads WrongType',
      detail: [
        FindingReason.RoleExpected,
        'roles[1]',
      ],
      text: 'spoon: `roles[1]` is `{ id, concept }`',
    },
    {
      code: FindingCode.UnknownFolder,
      condition: 'when rules outside slice leads UnknownFolder',
      detail: [
        FindingReason.RulesOutsideSlice,
      ],
      text: 'spoon: rules lie in a slice, always',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when set item expected leads WrongType',
      detail: [
        FindingReason.SetItemExpected,
        'sets.max-lines',
      ],
      text: 'spoon: `sets.max-lines` is `{ value, in }`',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when slot gone leads BadValue',
      detail: [
        FindingReason.SlotGone,
      ],
      text: "spoon: slots are gone; no entry writes into another rule's value, and the tool's own composition does the rest",
    },
    {
      code: FindingCode.BadValue,
      condition: 'when tag commands retired leads BadValue',
      detail: [
        FindingReason.TagCommandsRetired,
        'commands',
      ],
      text: "spoon: `!commands` is retired; write one script per tool under the group prefix, run by the runner's prefix group",
    },
    {
      code: FindingCode.BadValue,
      condition: 'when tag inherits retired leads BadValue',
      detail: [
        FindingReason.TagInheritsRetired,
        'inherits',
      ],
      text: "spoon: `!inherits` is retired; the tool's own composition (its `extends`) does it",
    },
    {
      code: FindingCode.BadValue,
      condition: 'when tag jsonc retired leads BadValue',
      detail: [
        FindingReason.TagJsoncRetired,
        'jsonc',
      ],
      text: "spoon: `!jsonc` is retired; a file's format is its extension, and JSON is read comment-tolerant",
    },
    {
      code: FindingCode.BadValue,
      condition: 'when tag on entry leads BadValue',
      detail: [
        FindingReason.TagOnEntry,
        'json',
      ],
      text: 'spoon: `!json` marks an entry, and a tag never does; an entry that holds its rule wholly writes `whole: true` beside `with`',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when tag place retired leads BadValue',
      detail: [
        FindingReason.TagPlaceRetired,
        'place',
      ],
      text: `spoon: \`!place\` is retired; write \`!regex '${writeVariable('marker.<concept>')}'\`, the one translation of its place`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when tag replace retired leads BadValue',
      detail: [
        FindingReason.TagReplaceRetired,
        'replace',
      ],
      text: "spoon: `!replace` is retired; the entry whose conditions strictly include the other's holds the leaf",
    },
    {
      code: FindingCode.BadValue,
      condition: 'when tag sorted retired leads BadValue',
      detail: [
        FindingReason.TagSortedRetired,
        'sorted',
      ],
      text: 'spoon: `!sorted` is retired; the output is written in a fixed order',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when tag text retired leads BadValue',
      detail: [
        FindingReason.TagTextRetired,
        'text',
      ],
      text: 'spoon: `!text` is retired; a `!copy` is copied verbatim, so write the file key alone',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when tag unknown leads BadValue',
      detail: [
        FindingReason.TagUnknown,
        'zzz',
      ],
      text: 'spoon: `!zzz` is no tag of the closed set: !regex, !copy, !json, !ini',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when tag unknown on key leads BadValue',
      detail: [
        FindingReason.TagUnknownOnKey,
        'zzz',
      ],
      text: 'spoon: `!zzz` is no tag of the closed set: !regex, !copy',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when tag words retired leads BadValue',
      detail: [
        FindingReason.TagWordsRetired,
        'words',
      ],
      text: 'spoon: `!words` is retired; write the value as the tool reads it, since no tag joins words',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when text expected leads WrongType',
      detail: [
        FindingReason.TextExpected,
        MarkerForm.Regex,
      ],
      text: 'spoon: `regex` is a text',
    },
    {
      code: FindingCode.WrongType,
      condition: 'when text or none expected leads WrongType',
      detail: [
        FindingReason.TextOrNoneExpected,
        'definition',
      ],
      text: 'spoon: `definition` is a text or null',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when tighten on type leads BadValue',
      detail: [
        FindingReason.TightenOnType,
        'tighten',
        'higher',
        'text',
      ],
      text: 'spoon: `tighten: higher` does not order a parameter of type `text`',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when unit start not first leads BadValue',
      detail: [
        FindingReason.UnitStartNotFirst,
        'x/u/a',
        writeVariable('unit.leaf'),
      ],
      text: `spoon: \`x/u/a\`: a unit start only begins a file key, as ${writeVariable('unit.leaf')}/<path>`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when unit start outside file key leads BadValue',
      detail: [
        FindingReason.UnitStartOutsideFileKey,
        `${writeVariable('unit.top')}/x`,
      ],
      text: `spoon: \`${writeVariable('unit.top')}/x\`: a unit start only begins a file key`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when unit start twice leads BadValue',
      detail: [
        FindingReason.UnitStartTwice,
        'a/b/c',
      ],
      text: 'spoon: `a/b/c` holds two unit starts, and a file key begins with one',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when unit values closed leads BadValue',
      detail: [
        FindingReason.UnitValuesClosed,
        writeVariable('unit.other'),
      ],
      text: `spoon: \`${writeVariable('unit.other')}\` is no unit value; the unit values are ${writeVariable('unit.top')}, ${writeVariable('unit.leaf')}, ${writeVariable('unit.members')} and ${writeVariable('unit.exclude')}`,
    },
    {
      code: FindingCode.BadValue,
      condition: 'when value-not-allowed names the value',
      detail: [
        FindingReason.ValueNotAllowed,
        'level',
        'may',
      ],
      text: 'spoon: `level` does not allow `may`',
    },
    {
      code: FindingCode.BadValue,
      condition: 'when value-not-allowed names no value',
      detail: [
        FindingReason.ValueNotAllowed,
        'level',
      ],
      text: 'spoon: `level` holds a value it does not allow',
    },
  ])('should write the finding for a person $condition', ({ code, detail, text }) => {
    // Act
    const written = describeFinding({
      code,
      detail,
      family: LawFamily.Records,
      subject: 'spoon',
    });

    // Assert
    expect(written).toBe(text);
  });
});
