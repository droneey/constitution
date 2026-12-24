import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf, FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapterFile,
  buildConcept,
  buildJoinedBook,
  buildMap,
  buildReadBook,
  buildRuleFile,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildVocabulary } from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues, PresetBook } from '../../../contents/value-objects';
import type { YamlMap, YamlValue } from '../../../document/value-objects';
import {
  readYaml,
  readYamlMap,
} from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding, FindingCode } from '../../../finding/value-objects';
import { createFinding, LawFamily } from '../../../finding/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { PresetBase, PresetEntry } from '../../value-objects';

interface RuleOf {
  readonly about?: string | undefined;
  readonly statement: string;
  readonly with?: readonly string[];
}

const buildRule = (rule: RuleOf): FileOf =>
  buildRuleFile({
    front: {
      about: buildMap({
        concept: 'about' in rule ? rule.about : 'code',
        role: 'code',
      }),
      'fact-type': 'code-does-thing',
      level: 'must',
      tightens: undefined,
      with: [
        ...(rule.with ?? []),
      ],
    },
    statement: rule.statement,
    why: 'It holds.',
  });

interface GlobMarkerOf {
  readonly concept: string;
  readonly globs: readonly string[];
  readonly id: string;
  readonly negatives: readonly string[];
  readonly positives: readonly string[];
}

const buildGlobMarker = (marker: GlobMarkerOf): YamlValue =>
  buildMap({
    concept: marker.concept,
    glob: [
      ...marker.globs,
    ],
    id: marker.id,
    neg: [
      ...marker.negatives,
    ],
    pos: [
      ...marker.positives,
    ],
  });

const buildChapter = (requires: readonly string[]): FileOf =>
  buildChapterFile({
    requires,
  });

const emptyVocabularyFile = buildVocabulary({});

const noMarkers = buildYamlFile('[]');

const baseFiles: BookFilesOf = {
  'book.yaml': buildYamlFile('{ id: std, requires: [] }'),
  'core/_code/markers.yaml': buildYamlFile(
    '- { id: src-file.path, concept: src-file, glob: [src/**], pos: [], neg: [] }',
  ),
  'core/_code/rules/r-a.md': buildRule({
    statement: `Keep a function under \`\${parameter.max-lines}\` lines.`,
  }),
  'core/_code/vocabulary.yaml': emptyVocabularyFile,
  'core/chapter.yaml': buildChapter([]),
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': buildVocabulary({
    concepts: [
      buildConcept({
        id: 'artefact',
      }),
      buildConcept({
        id: 'code',
        kindOf: 'artefact',
      }),
      buildConcept({
        id: 'src-file',
        kindOf: 'code',
      }),
    ],
    parameters: readYaml(`
      - { id: max-lines, type: number, default: 100, tighten: lower }
      - { id: keep-list, type: list, default: [ka, kb], tighten: subset }
      - { id: folder-name, type: text, default: shared, tighten: ~ }
    `),
  }),
  'implementations/@ruff/chapter.yaml': buildChapter([
    'python',
  ]),
  'implementations/@ruff/markers.yaml': noMarkers,
  'implementations/@ruff/vocabulary.yaml': emptyVocabularyFile,
  'languages/@python/chapter.yaml': buildChapter([]),
  'languages/@python/markers.yaml': noMarkers,
  'languages/@python/vocabulary.yaml': emptyVocabularyFile,
  'languages/@toml/chapter.yaml': buildChapter([]),
  'languages/@toml/markers.yaml': noMarkers,
  'languages/@toml/vocabulary.yaml': emptyVocabularyFile,
};

const requiringLib = buildYamlFile('{ id: std, requires: ["lib:code"] }');

const libFiles: BookFilesOf = {
  'book.yaml': buildYamlFile('{ id: lib, requires: [] }'),
  'core/_code/markers.yaml': noMarkers,
  'core/_code/vocabulary.yaml': emptyVocabularyFile,
  'core/chapter.yaml': buildChapter([]),
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': emptyVocabularyFile,
};

const buildPresetBook = (files: BookFilesOf, library: readonly ReadBook[] = []): PresetBook => {
  const { read } = buildJoinedBook(
    buildReadBook('std', {
      ...baseFiles,
      ...files,
    }),
    library,
  );

  return PresetBook.create(read, BookValues.create(read));
};

const buildJoinedPresetBook = (files: BookFilesOf, lib: BookFilesOf): PresetBook =>
  buildPresetBook(
    {
      'book.yaml': requiringLib,
      ...files,
    },
    [
      buildReadBook('lib', {
        ...libFiles,
        ...lib,
      }),
    ],
  );

const writePresetFile = (chapter: string, slice: string | undefined): string =>
  [
    chapter,
    ...(slice === undefined
      ? []
      : [
          slice,
        ]),
    'presets',
    'tool.yaml',
  ].join('/');

interface RecordOf {
  readonly chapter?: string;
  readonly files?: YamlMap;
  readonly slice?: string | undefined;
  readonly with?: readonly string[];
}

interface EntryOf extends RecordOf {
  readonly rule?: string;
}

const buildEntry = (fields: EntryOf): PresetEntry => {
  const entry = {
    chapter: 'core',
    files: buildMap({}),
    rule: 'r-a',
    slice: '_code',
    with: [],
    ...fields,
  };

  return {
    file: `${writePresetFile(entry.chapter, entry.slice)}#${entry.rule}`,
    files: entry.files,
    isWhole: false,
    place: {
      chapter: ChapterId.create(entry.chapter),
      slice: entry.slice,
    },
    presetFile: writePresetFile(entry.chapter, entry.slice),
    rule: entry.rule,
    tool: entry.chapter,
    with: entry.with,
  };
};

const buildRuleEntry = (rule: string, files: string): PresetEntry =>
  buildEntry({
    files: readYamlMap(files),
    rule,
  });

interface BaseOf extends RecordOf {
  readonly hasWhole?: boolean;
}

const buildBase = (fields: BaseOf): PresetBase => {
  const base = {
    chapter: 'core',
    files: buildMap({}),
    hasWhole: false,
    slice: undefined,
    with: [],
    ...fields,
  };

  return {
    file: `${writePresetFile(base.chapter, base.slice)}#${base.with.join('+')}`,
    files: base.files,
    hasWhole: base.hasWhole,
    place: {
      chapter: ChapterId.create(base.chapter),
      slice: base.slice,
    },
    presetFile: writePresetFile(base.chapter, base.slice),
    tool: base.chapter,
    with: base.with,
  };
};

const buildEntryFinding = (
  code: FindingCode,
  subject: string,
  ...detail: readonly string[]
): Finding =>
  createFinding(LawFamily.PresetEntries, code, {
    detail,
    subject,
  });

const buildRecordFinding = (
  code: FindingCode,
  subject: string,
  ...detail: readonly string[]
): Finding =>
  createFinding(LawFamily.Records, code, {
    detail,
    subject,
  });

export {
  baseFiles,
  buildBase,
  buildChapter,
  buildEntry,
  buildEntryFinding,
  buildGlobMarker,
  buildJoinedPresetBook,
  buildPresetBook,
  buildRecordFinding,
  buildRule,
  buildRuleEntry,
  emptyVocabularyFile,
  libFiles,
  noMarkers,
  requiringLib,
};
