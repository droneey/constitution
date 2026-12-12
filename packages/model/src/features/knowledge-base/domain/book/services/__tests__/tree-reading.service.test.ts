import { describe, expect, it } from 'bun:test';

import { Layer } from '../../../chapter/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { listOfCode } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { ChapterId } from '../../../shelf/value-objects';
import { FileRole } from '../../value-objects';
import { readBookTree } from '../tree-reading.service';

// Why: the paths come out of name order,
// so the tree is read in name order whatever order its paths come in.
const wellLaidPaths: readonly string[] = [
  'languages/@python/chapter.yaml',
  'languages/@python/vocabulary.yaml',
  'languages/@python/markers.yaml',
  'languages/@python/@django/chapter.yaml',
  'languages/@python/@django/vocabulary.yaml',
  'languages/@python/@django/markers.yaml',
  'book.yaml',
  '.git/config',
  'core/.DS_Store',
  'core/chapter.yaml',
  'core/vocabulary.yaml',
  'core/markers.yaml',
  'core/presets/nested/b.yaml',
  'core/presets/a.yaml',
  'core/_code/vocabulary.yaml',
  'core/_code/markers.yaml',
  'core/_code/rules/keep-it.md',
  'core/_code/presets/strict.yaml',
  'docs/notes.md',
];

const misplacedPaths: readonly string[] = [
  'core/vocabulary.yaml',
  'core/notes.txt',
  'core/_code/vocabulary.yaml',
  'core/_code/extra.txt',
  'core/_code/other/x.md',
  'core/_code/rules/notes.txt',
  'core/_code/rules/deep/x.md',
  'core/@inner/chapter.yaml',
  'core/rules/x.md',
  'core/misc/x.md',
  'languages/README.md',
  'languages/extras/notes.md',
  'languages/@/x.md',
  'languages/@python/chapter.yaml',
  'languages/@python/vocabulary.yaml',
  'languages/@python/markers.yaml',
  'languages/@python/@/x.md',
  'platforms/@python/chapter.yaml',
  'manual/@x/chapter.yaml',
  'langauges/chapter.yaml',
  'notes/sub/chapter.yaml',
];

describe('readBookTree', () => {
  it("should read a well-laid book's chapters in their layers, nested under their parents", () => {
    // Act
    const tree = readBookTree('std', wellLaidPaths);

    // Assert
    expect(tree.chapters).toStrictEqual(
      new Map([
        [
          ChapterId.create('python'),
          {
            folder: 'languages/@python',
            layer: Layer.Languages,
            parent: undefined,
          },
        ],
        [
          ChapterId.create('django'),
          {
            folder: 'languages/@python/@django',
            layer: Layer.Languages,
            parent: ChapterId.create('python'),
          },
        ],
      ]),
    );
  });

  it('should read each file of a well-laid book by its role, at its chapter and slice, hidden files skipped', () => {
    // Act
    const tree = readBookTree('std', wellLaidPaths);

    // Assert
    expect(tree.files).toStrictEqual([
      {
        path: 'book.yaml',
        place: {
          chapter: ChapterId.create('core'),
          slice: undefined,
        },
        role: FileRole.Book,
      },
      {
        path: 'core/vocabulary.yaml',
        place: {
          chapter: ChapterId.create('core'),
          slice: undefined,
        },
        role: FileRole.Vocabulary,
      },
      {
        path: 'core/markers.yaml',
        place: {
          chapter: ChapterId.create('core'),
          slice: undefined,
        },
        role: FileRole.Markers,
      },
      {
        path: 'core/chapter.yaml',
        place: {
          chapter: ChapterId.create('core'),
          slice: undefined,
        },
        role: FileRole.Chapter,
      },
      {
        path: 'core/_code/vocabulary.yaml',
        place: {
          chapter: ChapterId.create('core'),
          slice: '_code',
        },
        role: FileRole.Vocabulary,
      },
      {
        path: 'core/_code/markers.yaml',
        place: {
          chapter: ChapterId.create('core'),
          slice: '_code',
        },
        role: FileRole.Markers,
      },
      {
        path: 'core/_code/presets/strict.yaml',
        place: {
          chapter: ChapterId.create('core'),
          slice: '_code',
        },
        role: FileRole.Preset,
      },
      {
        path: 'core/_code/rules/keep-it.md',
        place: {
          chapter: ChapterId.create('core'),
          slice: '_code',
        },
        role: FileRole.Rule,
      },
      {
        path: 'core/presets/a.yaml',
        place: {
          chapter: ChapterId.create('core'),
          slice: undefined,
        },
        role: FileRole.Preset,
      },
      {
        path: 'core/presets/nested/b.yaml',
        place: {
          chapter: ChapterId.create('core'),
          slice: undefined,
        },
        role: FileRole.Preset,
      },
      {
        path: 'languages/@python/vocabulary.yaml',
        place: {
          chapter: ChapterId.create('python'),
          slice: undefined,
        },
        role: FileRole.Vocabulary,
      },
      {
        path: 'languages/@python/markers.yaml',
        place: {
          chapter: ChapterId.create('python'),
          slice: undefined,
        },
        role: FileRole.Markers,
      },
      {
        path: 'languages/@python/chapter.yaml',
        place: {
          chapter: ChapterId.create('python'),
          slice: undefined,
        },
        role: FileRole.Chapter,
      },
      {
        path: 'languages/@python/@django/vocabulary.yaml',
        place: {
          chapter: ChapterId.create('django'),
          slice: undefined,
        },
        role: FileRole.Vocabulary,
      },
      {
        path: 'languages/@python/@django/markers.yaml',
        place: {
          chapter: ChapterId.create('django'),
          slice: undefined,
        },
        role: FileRole.Markers,
      },
      {
        path: 'languages/@python/@django/chapter.yaml',
        place: {
          chapter: ChapterId.create('django'),
          slice: undefined,
        },
        role: FileRole.Chapter,
      },
    ]);
  });

  it('should find nothing in a well-laid book', () => {
    // Act
    const tree = readBookTree('std', wellLaidPaths);

    // Assert
    expect(tree.findings).toStrictEqual([]);
  });

  it.each<{
    readonly code: FindingCode;
    readonly condition: string;
    readonly findings: ReturnType<typeof readBookTree>['findings'];
  }>([
    {
      code: FindingCode.BookRecordMissing,
      condition: 'when the book holds no book record',
      findings: [
        {
          code: FindingCode.BookRecordMissing,
          detail: [],
          family: LawFamily.Books,
          subject: 'std',
        },
      ],
    },
    {
      code: FindingCode.ChapterRecordMissing,
      condition: 'when a chapter holds no chapter record',
      findings: [
        {
          code: FindingCode.ChapterRecordMissing,
          detail: [
            'core',
          ],
          family: LawFamily.Books,
          subject: 'core',
        },
      ],
    },
    {
      code: FindingCode.RecordFileMissing,
      condition: 'when a level lacks a record file',
      findings: [
        {
          code: FindingCode.RecordFileMissing,
          detail: [
            'markers.yaml',
          ],
          family: LawFamily.Books,
          subject: 'core',
        },
        {
          code: FindingCode.RecordFileMissing,
          detail: [
            'markers.yaml',
          ],
          family: LawFamily.Books,
          subject: 'core:code',
        },
      ],
    },
    {
      code: FindingCode.UnknownFile,
      condition: 'when a file lies outside the layout',
      findings: [
        {
          code: FindingCode.UnknownFile,
          detail: [
            FindingReason.FileOutsideLayout,
          ],
          family: LawFamily.Books,
          subject: 'core/notes.txt',
        },
        {
          code: FindingCode.UnknownFile,
          detail: [
            FindingReason.FileOutsideLayout,
          ],
          family: LawFamily.Books,
          subject: 'core/_code/extra.txt',
        },
        {
          code: FindingCode.UnknownFile,
          detail: [
            FindingReason.FileOutsideLayout,
          ],
          family: LawFamily.Books,
          subject: 'languages/README.md',
        },
      ],
    },
    {
      code: FindingCode.ChapterInCore,
      condition: 'when a chapter lies in core',
      findings: [
        {
          code: FindingCode.ChapterInCore,
          detail: [],
          family: LawFamily.Books,
          subject: 'core/@inner',
        },
      ],
    },
    {
      code: FindingCode.UnknownFolder,
      condition: 'when a folder is no layer, chapter, slice or rules folder',
      findings: [
        {
          code: FindingCode.UnknownFolder,
          detail: [
            FindingReason.FolderInSlice,
          ],
          family: LawFamily.Books,
          subject: 'core/_code/other',
        },
        {
          code: FindingCode.UnknownFolder,
          detail: [
            FindingReason.NotChapterOrSlice,
          ],
          family: LawFamily.Books,
          subject: 'core/misc',
        },
        {
          code: FindingCode.UnknownFolder,
          detail: [
            FindingReason.RulesOutsideSlice,
          ],
          family: LawFamily.Books,
          subject: 'core/rules',
        },
        {
          code: FindingCode.UnknownFolder,
          detail: [
            FindingReason.NotLayer,
          ],
          family: LawFamily.Books,
          subject: 'langauges',
        },
        {
          code: FindingCode.UnknownFolder,
          detail: [
            FindingReason.NotChapter,
          ],
          family: LawFamily.Books,
          subject: 'languages/@',
        },
        {
          code: FindingCode.UnknownFolder,
          detail: [
            FindingReason.NotChapterOrSlice,
          ],
          family: LawFamily.Books,
          subject: 'languages/@python/@',
        },
        {
          code: FindingCode.UnknownFolder,
          detail: [
            FindingReason.NotChapter,
          ],
          family: LawFamily.Books,
          subject: 'languages/extras',
        },
        {
          code: FindingCode.UnknownFolder,
          detail: [
            FindingReason.NotLayer,
          ],
          family: LawFamily.Books,
          subject: 'manual',
        },
      ],
    },
    {
      code: FindingCode.NotRuleFile,
      condition: 'when a rules folder holds what is no rule file',
      findings: [
        {
          code: FindingCode.NotRuleFile,
          detail: [],
          family: LawFamily.Books,
          subject: 'core/_code/rules/notes.txt',
        },
        {
          code: FindingCode.NotRuleFile,
          detail: [],
          family: LawFamily.Books,
          subject: 'core/_code/rules/deep',
        },
      ],
    },
  ])(
    'should find every file and folder that lies out of the layout $condition',
    ({ code, findings }) => {
      // Act
      const tree = readBookTree('std', misplacedPaths);

      // Assert
      expect(listOfCode(tree.findings, code)).toStrictEqual(findings);
    },
  );

  it('should find a chapter written in two layers', () => {
    // Act
    const tree = readBookTree('std', misplacedPaths);

    // Assert
    expect(listOfCode(tree.findings, FindingCode.DuplicateId)).toStrictEqual([
      {
        code: FindingCode.DuplicateId,
        detail: [
          'platforms/@python',
          'languages/@python',
        ],
        family: LawFamily.Records,
        subject: 'python',
      },
    ]);
  });

  it('should read only the files that lie where the layout puts them', () => {
    // Act
    const tree = readBookTree('std', misplacedPaths);

    // Assert
    expect([
      [
        ...tree.chapters.keys(),
      ],
      tree.files.map((file) => file.path),
    ]).toStrictEqual([
      [
        ChapterId.create('python'),
      ],
      [
        'core/vocabulary.yaml',
        'core/_code/vocabulary.yaml',
        'languages/@python/vocabulary.yaml',
        'languages/@python/markers.yaml',
        'languages/@python/chapter.yaml',
      ],
    ]);
  });

  it('should read core whole when a layer read before it holds a chapter of its name', () => {
    // Act
    const tree = readBookTree('std', [
      'capabilities/@core/chapter.yaml',
      'capabilities/@core/markers.yaml',
      'capabilities/@core/vocabulary.yaml',
      'core/chapter.yaml',
      'core/markers.yaml',
      'core/vocabulary.yaml',
    ]);

    // Assert
    expect(tree.files.map((file) => file.path)).toStrictEqual([
      'capabilities/@core/vocabulary.yaml',
      'capabilities/@core/markers.yaml',
      'capabilities/@core/chapter.yaml',
      'core/vocabulary.yaml',
      'core/markers.yaml',
      'core/chapter.yaml',
    ]);
  });

  it('should find only the missing book record of a book of no file', () => {
    // Act
    const tree = readBookTree('std', []);

    // Assert
    expect(tree).toStrictEqual({
      chapters: new Map(),
      files: [],
      findings: [
        {
          code: FindingCode.BookRecordMissing,
          detail: [],
          family: LawFamily.Books,
          subject: 'std',
        },
      ],
    });
  });
});
