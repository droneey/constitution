import { describe, expect, it } from 'bun:test';

import { writeVariable } from '../../../domain/document/value-objects';
import { FindingCode, LawFamily } from '../../../domain/finding/value-objects';
import { RuleSection } from '../../../domain/rule/value-objects';
import { describeFinding } from '../finding.renderer';

const describeWritten = (written: string): string => {
  const [first, ...detail] = written.split(' | ');
  const code = Object.values(FindingCode).find((known) => known === first);

  if (code === undefined) {
    throw new RangeError(`No finding has the code ${first}`);
  }

  return describeFinding({
    code,
    detail,
    family: LawFamily.Records,
    subject: 'spoon',
  });
};

describe('describeFinding', () => {
  it.each(
    Object.entries({
      'about-not-a-kind | spoon | tool':
        'spoon: its subject `spoon` is no kind of `tool`, the concept its role plays',
      'about-not-a-role | holds | cook': 'spoon: `cook` is no role of the fact type `holds`',
      'about-not-used | spoon': 'spoon: no record the rule reads is a kind of its subject `spoon`',
      'admitted-is-kin-word | cutlery | fork':
        'spoon: its admitted word `cutlery` names `fork`, a wider or narrower concept',
      'admitted-word | scoop | spoon':
        'spoon: writes the admitted word `scoop` for `spoon`, not its term',
      'against-the-chain | react': 'spoon: requires `react`, against the chain of layers',
      'backreference-without-instance | module | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, a backreference has no instance to read: `module`',
      'backreference-without-instance | no-instance | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, a backreference has no instance to read: no place captures one',
      'bad-value | level | may': 'spoon: holds a bad value: `level`, `may`',
      'base-clash | core/presets/b.yaml | indent':
        'spoon: writes `indent` as `core/presets/b.yaml` does, and neither includes the other',
      'base-holds-whole | ruff': 'spoon: the base of `ruff` holds no rule, so it has no `whole`',
      'base-leaf-held-by-rule | a.toml:line-length | max-lines':
        'spoon: `a.toml:line-length` is written by the rule `max-lines` too',
      'base-literal-is-name | test-word | spec | a.toml:pattern':
        'spoon: `a.toml:pattern` writes `spec`, the name parameter `test-word` holds',
      'base-literal-is-parameter | max-lines | 100 | a.toml:max':
        'spoon: `a.toml:max` writes `100`, the value of parameter `max-lines`',
      'base-reads-record | parameter | max-lines':
        'spoon: the base reads the parameter `max-lines`, and a base reads no record',
      'bold-names-nothing | ladle': 'spoon: its bold `ladle` names no concept',
      'book-found-twice | std | ./node_modules/std | std':
        'spoon: the books its `books` names at `./node_modules/std`, `std` are one book, `std`, found twice',
      'book-record-missing':
        'spoon: the book holds no book.yaml, or one that is no plain file or no plain text',
      'chapter-differs | std | base': 'spoon: `std` places this chapter otherwise than `base` does',
      'chapter-in-core': 'spoon: core holds no chapter',
      'chapter-record-missing | languages/@python':
        'spoon: `languages/@python` holds no chapter.yaml',
      'concept-not-a-kind | keep-it | spoon | fork':
        'spoon: tightens `keep-it`, though its subject `spoon` is no kind of `fork`',
      [`copy-reads-record | ./copied.toml | ${writeVariable('marker.x')}`]: `spoon: the copied \`./copied.toml\` reads \`${writeVariable('marker.x')}\`, a record of the model`,
      'cycle | keep-it': 'spoon: tightens `keep-it`, which tightens it back',
      'definition-holds-a-default | 100':
        "spoon: its definition holds `100`, a parameter's default",
      'definition-names-nothing | ladle':
        'spoon: its definition marks `ladle`, which names no concept',
      'duplicate-id | platforms/@python | languages/@python':
        'spoon: the id is written again, at `platforms/@python`, `languages/@python`',
      [`empty-section | ${RuleSection.Examples}`]: 'spoon: its `## Examples` is empty',
      'entry-literal-is-parameter | max-lines | 100 | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, its entry writes `100`, the value of parameter `max-lines`',
      'entry-literal-is-place | module | src/ | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, its entry writes `src/`, the place of `module`',
      'entry-outside-scope | base/r-arch-b | base/core:architecture':
        'spoon: its entry of `base/r-arch-b` names a rule of `base/core:architecture`, outside what the book requires',
      'event-in-core | commit': 'spoon: an event marker of `commit` lies in core',
      'extra-field | colour': 'spoon: `colour` is no field of the record',
      'fact-type-differs | keep-it | holds | uses':
        'spoon: tightens `keep-it`, a rule of the fact type `uses`, not `holds`',
      'fixture-not-run | spoon.path | pos[1]':
        'spoon: the fixture `pos[1]` of `spoon.path` never ran',
      'format-unknown | makefile | map':
        'spoon: `makefile` holds a map under a name with no extension the program writes; tag a map with its format (!json, !ini), or write lines or !copy',
      'format-unknown | makefile | other':
        'spoon: `makefile` holds `other` under a name with no extension the program writes; tag a map with its format (!json, !ini), or write lines or !copy',
      'genus-cycle | cutlery': 'spoon: its genus `cutlery` is, through its genera, a kind of it',
      'grammar-missing | spoon.ts | typescript':
        'spoon: `spoon.ts` reads the grammar `typescript`, which the book does not bring; one of a book it requires is named `<book>/<name>`',
      'host-marks-no-file | code': 'spoon: its host `code` marks no file',
      'join-empty | module | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, the place `module` joins nothing',
      'join-unwritable | module | plain | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, no regex writes the place of `module` by `plain`',
      'join-unwritable | module | instance | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, no regex writes the place of `module` by its instance',
      'join-unwritable | module | leak | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, the split of `module` leaks: a list misses a `!` glob of the split or holds a glob after a `!`',
      'join-unwritable | module | partial | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, the split of `module` writes one form without the other, or both in one list',
      'join-unwritable | !gen/** | mixed | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, `!gen/**` starts with `!` beside a split, whose tool reads it as a name',
      'grammar-refused | other': 'spoon: a grammar the parser cannot use',
      'grammar-refused | grammar-incompatible':
        'spoon: the parser does not read this grammar: it was built for another version, or fails as it reads',
      'grammar-refused | grammar-not-alone':
        'spoon: it holds no language, or asks for more than a grammar may, such as to run code, load a library or print',
      'grammar-refused | grammar-unread':
        'spoon: the grammar was not read: it is no plain file, or larger than a grammar may be',
      'grammar-refused | grammar-not-wasm': 'spoon: it is no WebAssembly module',
      'layout-restated | marker | presets.gen | pattern': `spoon: the marker writes the presets' layout as text, \`presets.gen\`, in its pattern; write ${writeVariable('constitution.presets')}`,
      'layout-restated | marker | presets.gen/a | pos-fixture': `spoon: the marker writes the presets' layout as text, \`presets.gen/a\`, in a positive fixture; write ${writeVariable('constitution.presets')}`,
      'layout-restated | marker | presets.gen/b | neg-fixture': `spoon: the marker writes the presets' layout as text, \`presets.gen/b\`, in a negative fixture; write ${writeVariable('constitution.presets')}`,
      'leaf-clash | keep-short | indent | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, writes `indent` as `keep-short` does, and neither holds the leaf',
      'level-weaker | keep-it': 'spoon: tightens `keep-it` at a weaker level',
      'literal-house-form | test-word | Spec':
        'spoon: writes `Spec` in the house form of parameter `test-word`',
      'literal-in-statement | max-lines | 100':
        'spoon: its statement writes `100`, the value of parameter `max-lines`',
      'literal-is-name | test-word | spec':
        'spoon: writes `spec`, the name parameter `test-word` holds',
      'literal-not-owned | src/ | core,python':
        'spoon: writes `src/`, which markers of core,python mark',
      'marker-restated | fork.path': 'spoon: restates the marker `fork.path`',
      'marker-without-fixtures | spoon.path | pos': 'spoon: `spoon.path` has no `pos` fixture',
      'misplaced | rule | python | core': 'spoon: lies outside its place: `rule`, `python`, `core`',
      'missing-field | id': 'spoon: misses the field `id`',
      'missing-field | glob | regex | tree-sitter | event':
        'spoon: writes none of `glob`, `regex`, `tree-sitter`, `event`',
      [`missing-section | ${RuleSection.Why}`]: 'spoon: misses its `## Why`',
      'names-a-specific-chapter | react | with':
        'spoon: its `with` names the specific chapter `react`',
      'names-nothing | rule | about | ladle':
        "spoon: the rule's `about` names `ladle`, which is nothing",
      'near-duplicate-unlinked | keep-it-short':
        'spoon: nearly restates `keep-it-short`, and neither names the other',
      'negative-fixture-matched | spoon.path | 2':
        'spoon: `spoon.path` marks its negative fixture 2',
      'no-blank-line': 'spoon: no blank line follows the front matter',
      'no-front-matter': 'spoon: the rule file holds no front matter',
      'not-a-list | map': 'spoon: is a map, not a list',
      'not-a-record | tagged | regex': 'spoon: is a tagged node `!regex`, not a map',
      'not-a-rule-file': 'spoon: a rules folder holds only rule files',
      'override-binds-nothing | std/keep-it': 'spoon: its override of `std/keep-it` binds no rule',
      'override-in-off-chapter | std/keep-it':
        'spoon: its override of `std/keep-it` lies in a chapter it turns off',
      'override-not-lower | std/keep-it | should':
        'spoon: its override of `std/keep-it` to `should` lowers nothing',
      'override-not-lower | std/keep-it': 'spoon: its override of `std/keep-it` names no level',
      'override-without-reason | std/keep-it':
        'spoon: its override of `std/keep-it` gives no reason',
      'parameter-collision | test-word | spec | src/':
        'spoon: writes `spec` at `src/`, as parameter `test-word` does',
      'parameter-outside-code | max-lines':
        'spoon: its statement reads parameter `max-lines` outside a code span',
      'part-cycle | drawer': 'spoon: is part of `drawer`, which is part of it',
      'part-in-instance-untested | module | file | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, no fixture tests `file` within an instance of `module`',
      'placement-undecided | python | ruby':
        'spoon: its place is undecided between `python`, `ruby`',
      'positive-fixture-missed | spoon.path | 1':
        'spoon: `spoon.path` misses its positive fixture 1',
      [`preset-file-misplaced | keep-it | ${writeVariable('constitution.presets')}/ruff/a.toml`]: `spoon: \`keep-it\` writes \`${writeVariable('constitution.presets')}/ruff/a.toml\` in another chapter's presets folder`,
      'preset-reads-foreign-marker | module | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, reads the marker of `module`, which the rule never names',
      'preset-reads-foreign-parameter | max-lines | core/presets/tool.yaml':
        'spoon: in `core/presets/tool.yaml`, reads parameter `max-lines`, which the rule never reads',
      'reading-names-no-role | cook': 'spoon: its reading names `cook`, no role of it',
      'record-file-missing | markers.yaml': 'spoon: holds no `markers.yaml`',
      'record-misplaced | keep-it | _code':
        'spoon: `keep-it` lies outside `_code`, where it belongs',
      'record-misplaced | keep-it | chapter-level':
        'spoon: `keep-it` lies outside the chapter level, where it belongs',
      'record-unused | concept': 'spoon: no record reads this concept',
      'reference-cycle | module': 'spoon: its references lead back to the place of `module`',
      'refers-outside-scope | kind-of | component | react':
        'spoon: its `kind-of` names `component`, whose `react` is outside its scope',
      'requires-cycle | react': 'spoon: requires `react`, which requires it',
      'requires-parent | javascript': 'spoon: requires `javascript`, its own parent',
      'requires-redundant | javascript | typescript':
        'spoon: requires `javascript`, which `typescript` requires already',
      'requires-unmet | react | typescript':
        'spoon: `react` requires `typescript`, which it does not hold',
      'role-differs | keep-it | tool | holder':
        'spoon: tightens `keep-it`, a rule of the role `holder`, not `tool`',
      'rule-id-in-statement | keep-it': 'spoon: its statement names the rule `keep-it` by its id',
      'set-clash | d-app': 'spoon: `d-app` takes two values of it, neither outranking the other',
      'set-in-no-place | max-lines | module':
        'spoon: sets `max-lines` in the place of `module`, which marks no file',
      'set-without-effect | max-lines | default':
        'spoon: its value of `max-lines` adds nothing to the default',
      'set-without-effect | ignored | default | core':
        'spoon: its value of `ignored` adds nothing to the default and `core`',
      'term-unmarked | spoon': 'spoon: writes the term `spoon` unmarked',
      'tightens-outside-scope | keep-it | python:code':
        'spoon: tightens `keep-it`, whose `python:code` is outside its scope',
      'unknown-file | other': 'spoon: an unknown file',
      'unknown-folder': 'spoon: an unknown folder',
      'unreadable | unparsable | 2 | 5':
        'spoon: cannot be read, since it is no YAML, at line 2, column 5',
      'unreadable | too-deep': 'spoon: cannot be read, since it nests too deep',
      'unreadable | other': 'spoon: cannot be read, since `other`',
      'value-marks-nothing | ext-word | spoon.path':
        'spoon: its value of `ext-word` leaves `spoon.path` marking nothing',
      'value-of-wrong-type | default': "spoon: the default is not of the parameter's type",
      'value-of-wrong-type | set | python':
        "spoon: the value `python` sets is not of the parameter's type",
      'value-unset | keep-it | max-lines':
        'spoon: `keep-it` reads parameter `max-lines`, which nothing sets',
      'when-wider | keep-it | react':
        'spoon: tightens `keep-it` where `react` widens its conditions',
      'with-implied | react | javascript':
        'spoon: its `with` names a chapter another one implies: `react`, `javascript`',
      'with-need-unread | react': 'spoon: needs `react`, and nothing reads it',
      'with-not-needed | react': 'spoon: its `with` names `react`, which it does not need',
      'word-names-two-concepts | spoon | scoop': 'spoon: the word names both `spoon` and `scoop`',
      'word-sense-to-check | spoon': 'spoon: check the sense in which it writes `spoon`',
      'wrong-type | about': 'spoon: holds a value of the wrong type: `about`',
      'wrong-type | about-expected | about': 'spoon: `about` is `{ role, concept }`',
      'wrong-type | boolean-expected | whole': 'spoon: `whole` is true or false',
      'wrong-type | book-part-expected | requires[2]':
        'spoon: `requires[2]` is `<book>` or `<book>:<slice>`',
      'bad-value | brace-in-glob | glob':
        'spoon: `glob` holds no braces; write each alternative as its own glob',
      'bad-value | chapter-as-key | python':
        'spoon: `python` is a chapter, and a chapter is a condition: write it in `with`',
      'wrong-type | chapter-id-expected | with[2]': "spoon: `with[2]` is a chapter's id",
      'wrong-type | chapters-expected | with': 'spoon: `with` is a list of chapters',
      'wrong-type | concepts-expected | sets.max-lines.in':
        'spoon: `sets.max-lines.in` is a list of concepts, [] for the whole unit',
      'bad-value | copy-not-whole': "spoon: a `!copy` is a file key's whole value",
      'wrong-type | copy-path-expected':
        'spoon: a `!copy` holds a path, relative to the preset file',
      [`bad-value | copy-path-reads-variable | ${writeVariable('constitution.presets')}/x`]: `spoon: \`!copy ${writeVariable('constitution.presets')}/x\` names a file of the entry's book relative to the preset file, and its path reads no variable`,
      'bad-value | copy-target-missing | copied/missing.txt':
        'spoon: `!copy copied/missing.txt` names no file of the book',
      'bad-value | core-requires | requires':
        "spoon: core's `requires` is empty, since core requires nothing",
      'wrong-type | entries-expected | core/presets/tool.yaml':
        'spoon: its value in `core/presets/tool.yaml` is a list of entries',
      'wrong-type | entry-expected | core/presets/tool.yaml':
        'spoon: each entry in `core/presets/tool.yaml` is a map',
      'unknown-file | file-not-copied': 'spoon: no entry copies this file',
      'unknown-file | file-outside-layout': 'spoon: no file of a book lies here',
      'unknown-folder | folder-in-slice': 'spoon: a slice holds only `rules/` and `presets/`',
      'bad-value | format-tag-not-whole | json':
        "spoon: the format tag `!json` is a file key's whole value",
      'bad-value | forms-many | glob | event': 'spoon: a marker has one form, not `glob`, `event`',
      'bad-value | glob-expected | exclude[1]': 'spoon: `exclude[1]` is a glob',
      'bad-value | glob-reads-no-atom | glob | ext-word':
        'spoon: `glob` reads `ext-word`, whose value is no atom of a glob',
      [`bad-value | glob-reads-other | glob | ${writeVariable('env.HOME')}`]: `spoon: an item of \`glob\` reads only parameters, markers and presets, not \`${writeVariable('env.HOME')}\``,
      'wrong-type | globs-expected | glob':
        'spoon: `glob` is a list of globs, `!` before one that excludes',
      [`bad-value | gone-folders | ${writeVariable('unit.depth')}`]: `spoon: \`${writeVariable('unit.depth')}\` is gone; a unit's place among folders is a marker's (${writeVariable('marker.<concept>')}), or review's`,
      [`bad-value | gone-is-root | ${writeVariable('workspace.isRoot')}`]: `spoon: \`${writeVariable('workspace.isRoot')}\` is gone; a setting for a unit that holds others is a plain key whose value reads ${writeVariable('unit.members')}`,
      [`bad-value | gone-members | ${writeVariable('workspace.members')}`]: `spoon: \`${writeVariable('workspace.members')}\` is gone; write ${writeVariable('unit.members')}, a whole list item`,
      [`bad-value | gone-namespace | ${writeVariable('workspace.other')}`]: `spoon: \`${writeVariable('workspace.other')}\` is gone; a condition is \`with\`, and a file's unit a start (${writeVariable('unit.top')}/, ${writeVariable('unit.leaf')}/)`,
      [`bad-value | gone-run | ${writeVariable('constitution.run')}`]: `spoon: \`${writeVariable('constitution.run')}\` is gone: the Constitution does not run a unit's checks`,
      [`bad-value | gone-top | ${writeVariable('file.isTop')}`]: `spoon: \`${writeVariable('file.isTop')}\` is gone; write the file key as ${writeVariable('unit.top')}/<path>`,
      [`bad-value | gone-value | ${writeVariable('package.name')}`]: `spoon: \`${writeVariable('package.name')}\` is gone`,
      'bad-value | guard-folders | a.json ? x | a.json': `spoon: \`a.json ? x\`: a \`?\` guard is gone, and \`with\` is the only condition; a unit's place among folders is a marker's (${writeVariable('marker.<concept>')}), or review's`,
      'bad-value | guard-in-key | k ? c':
        'spoon: `k ? c`: a `?` guard is gone, and `with` is the only condition',
      'bad-value | guard-leaf | a.json ? x | a.json': `spoon: \`a.json ? x\`: a \`?\` guard is gone, and \`with\` is the only condition; write ${writeVariable('unit.leaf')}/a.json`,
      'bad-value | guard-members | a.json ? x | a.json': `spoon: \`a.json ? x\`: a \`?\` guard is gone, and \`with\` is the only condition; write a.json, a plain key whose value reads ${writeVariable('unit.members')}`,
      'bad-value | guard-top | a.json ? x | a.json': `spoon: \`a.json ? x\`: a \`?\` guard is gone, and \`with\` is the only condition; write ${writeVariable('unit.top')}/a.json`,
      'bad-value | guard-with | a.json ? x | a.json': `spoon: \`a.json ? x\`: a \`?\` guard is gone, and \`with\` is the only condition; a unit start (${writeVariable('unit.top')}/, ${writeVariable('unit.leaf')}/) says where a file lies`,
      'wrong-type | list-expected | requires': 'spoon: `requires` is a list ([] when empty)',
      'wrong-type | map-expected | sets': 'spoon: `sets` is a map ({} when empty)',
      [`bad-value | unit-list-in-file-key | ${writeVariable('unit.members')} | ${writeVariable('unit.members')}`]: `spoon: \`${writeVariable('unit.members')}\`: ${writeVariable('unit.members')} is only a whole list item, never a file key`,
      [`bad-value | unit-list-in-scalar | ${writeVariable('unit.members')} | ${writeVariable('unit.members')}`]: `spoon: \`${writeVariable('unit.members')}\`: ${writeVariable('unit.members')} is only a whole list item, never a scalar value`,
      [`bad-value | unit-list-in-setting-key | ${writeVariable('unit.exclude')} | ${writeVariable('unit.exclude')}`]: `spoon: \`${writeVariable('unit.exclude')}\`: ${writeVariable('unit.exclude')} is only a whole list item, never a setting key`,
      [`bad-value | unit-list-twice | ${writeVariable('unit.members')} | ${writeVariable('unit.members')}`]: `spoon: \`${writeVariable('unit.members')}\`: ${writeVariable('unit.members')} is written once in an item`,
      'unknown-folder | not-chapter':
        'spoon: a layer holds only chapters, each folder named `@<chapter>`',
      'unknown-folder | not-chapter-or-slice':
        'spoon: a chapter level holds only chapters (`@`) and slices (`_`)',
      [`bad-value | not-generator-value | ${writeVariable('constitution.nope')}`]: `spoon: \`${writeVariable('constitution.nope')}\` is no value the generator writes`,
      'unknown-file | grammar-outside-folder':
        "spoon: a layer holds no `.wasm` file; a grammar lies in `grammars/` at the book's top",
      'unknown-file | not-grammar-file':
        'spoon: `grammars/` holds only grammars, each a file named `<name>.wasm` in lower-case letters, digits, `-` and `_`, the first a letter or a digit',
      'unknown-folder | not-layer': 'spoon: a folder that holds a chapter is a layer',
      'wrong-type | override-expected | overrides[1]':
        'spoon: `overrides[1]` is `{ rule | chapter, level, reason }`',
      'bad-value | override-not-qualified | overrides | keep-short':
        'spoon: `overrides` names `keep-short`, which is no `<book>/<rule id>` or `<book>/<chapter>`',
      'wrong-type | preset-map-expected':
        'spoon: a preset file is a map from a rule id, or `*`, to a list of entries',
      'wrong-type | query-expected | tree-sitter':
        'spoon: `tree-sitter` is `{ grammars: [<grammar>, …], query: <query> }`',
      'bad-value | question-mark-in-file-key | a?b.json':
        'spoon: `a?b.json` holds a `?`, and a file key is a path',
      'bad-value | negation-in-exclude | exclude[1]':
        'spoon: a glob of `exclude[1]` only leaves a path out, so it never starts with `!`',
      'bad-value | reference-in-exclude | exclude[1]':
        'spoon: a glob of `exclude[1]` holds no reference to a marker',
      'bad-value | reference-not-whole | glob':
        'spoon: in `glob`, a reference to a marker is a whole item, never part of a glob',
      [`bad-value | split-not-whole | !${writeVariable('marker.code.include')}`]: `spoon: \`!${writeVariable('marker.code.include')}\`: ${writeVariable('marker.<concept>.include')} and ${writeVariable('marker.<concept>.exclude')} are only a whole list item`,
      [`bad-value | split-part-unknown | ${writeVariable('marker.code.other')}`]: `spoon: \`${writeVariable('marker.code.other')}\` is no part of a place; the parts are ${writeVariable('marker.<concept>.exclude')}, ${writeVariable('marker.<concept>.include')}, ${writeVariable('marker.<concept>.module')}`,
      'bad-value | regex-outside-core | regex | (?i) | *+':
        'spoon: `regex` holds a construct outside the core all engines share: `(?i)`, `*+`',
      'wrong-type | regex-place-expected | !regex': `spoon: \`!regex\` is '${writeVariable('marker.<concept>')}', '${writeVariable('marker.<whole>')}/${writeVariable('marker.<part>')}', a list of them, '${writeVariable('unit.exclude')}', or a text that reads a parameter and no place`,
      'wrong-type | role-expected | roles[1]': 'spoon: `roles[1]` is `{ id, concept }`',
      'unknown-folder | rules-outside-slice': 'spoon: rules lie in a slice, always',
      'wrong-type | set-item-expected | sets.max-lines':
        'spoon: `sets.max-lines` is `{ value, in }`',
      'bad-value | slot-gone':
        "spoon: slots are gone; no entry writes into another rule's value, and the tool's own composition does the rest",
      'bad-value | tag-commands-retired | commands':
        "spoon: `!commands` is retired; write one script per tool under the group prefix, run by the runner's prefix group",
      'bad-value | tag-inherits-retired | inherits':
        "spoon: `!inherits` is retired; the tool's own composition (its `extends`) does it",
      'bad-value | tag-jsonc-retired | jsonc':
        "spoon: `!jsonc` is retired; a file's format is its extension, and JSON is read comment-tolerant",
      'bad-value | tag-on-entry | json':
        'spoon: `!json` marks an entry, and a tag never does; an entry that holds its rule wholly writes `whole: true` beside `with`',
      'bad-value | tag-place-retired | place': `spoon: \`!place\` is retired; write \`!regex '${writeVariable('marker.<concept>')}'\`, the one translation of its place`,
      'bad-value | tag-replace-retired | replace':
        "spoon: `!replace` is retired; the entry whose conditions strictly include the other's holds the leaf",
      'bad-value | tag-sorted-retired | sorted':
        'spoon: `!sorted` is retired; the output is written in a fixed order',
      'bad-value | tag-text-retired | text':
        'spoon: `!text` is retired; a `!copy` is copied verbatim, so write the file key alone',
      'bad-value | tag-unknown | zzz':
        'spoon: `!zzz` is no tag of the closed set: !regex, !copy, !json, !ini',
      'bad-value | tag-unknown-on-key | zzz':
        'spoon: `!zzz` is no tag of the closed set: !regex, !copy',
      'bad-value | tag-words-retired | words':
        'spoon: `!words` is retired; write the value as the tool reads it, since no tag joins words',
      'wrong-type | text-expected | regex': 'spoon: `regex` is a text',
      'wrong-type | text-or-none-expected | definition': 'spoon: `definition` is a text or null',
      'bad-value | tighten-on-type | tighten | higher | text':
        'spoon: `tighten: higher` does not order a parameter of type `text`',
      [`bad-value | unit-start-not-first | x/u/a | ${writeVariable('unit.leaf')}`]: `spoon: \`x/u/a\`: a unit start only begins a file key, as ${writeVariable('unit.leaf')}/<path>`,
      [`bad-value | unit-start-outside-file-key | ${writeVariable('unit.top')}/x`]: `spoon: \`${writeVariable('unit.top')}/x\`: a unit start only begins a file key`,
      'bad-value | unit-start-twice | a/b/c':
        'spoon: `a/b/c` holds two unit starts, and a file key begins with one',
      [`bad-value | unit-values-closed | ${writeVariable('unit.other')}`]: `spoon: \`${writeVariable('unit.other')}\` is no unit value; the unit values are ${writeVariable('unit.exclude')}, ${writeVariable('unit.leaf')}, ${writeVariable('unit.members')}, ${writeVariable('unit.top')}`,
      'bad-value | value-not-allowed | level | may': 'spoon: `level` does not allow `may`',
      'bad-value | value-not-allowed | level': 'spoon: `level` holds a value it does not allow',
    }),
  )('should write the finding %s for a person', (finding, text) => {
    // Act
    const written = describeWritten(finding);

    // Assert
    expect(written).toBe(text);
  });
});
