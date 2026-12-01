import type { BookId, Requirement } from '../../shelf/value-objects';
import { BookItem, ChapterId } from '../../shelf/value-objects';
import type { ChapterReference, RuleReference } from './declaration-record.value-object';
import { DeclarationRecord } from './declaration-record.value-object';

enum OverrideLevel {
  Off = 'off',
  Should = 'should',
}

const overrideLevels: ReadonlySet<string | undefined> = new Set(Object.values(OverrideLevel));

const checkIsOverrideLevel = (level: string | undefined): level is OverrideLevel =>
  overrideLevels.has(level);

interface Declaration {
  readonly books: readonly Requirement[];
  readonly chapters: ReadonlySet<ChapterId>;
  readonly lowered: readonly RuleReference[];
  readonly loweredChapters: readonly ChapterReference[];
  readonly off: readonly RuleReference[];
  readonly offChapters: readonly ChapterReference[];
}

const createDeclaration = (record: DeclarationRecord): Declaration => {
  const overrides = DeclarationRecord.readOverrides(record);
  const chapterOverrides = DeclarationRecord.readChapterOverrides(record);

  return {
    books: BookItem.listRequirements(record.books),
    chapters: new Set(ChapterId.readAll(record.chapters)),
    lowered: overrides.filter((override) => override.level === OverrideLevel.Should),
    loweredChapters: chapterOverrides.filter((override) => override.level === OverrideLevel.Should),
    off: overrides.filter((override) => override.level === OverrideLevel.Off),
    offChapters: chapterOverrides.filter((override) => override.level === OverrideLevel.Off),
  };
};

const checkIsAmong = (
  references: readonly ChapterReference[],
  place: {
    readonly book: BookId | undefined;
    readonly chapter: string;
  },
): boolean =>
  references.some(
    (reference) => reference.book === place.book && reference.chapter === place.chapter,
  );

const Declaration = {
  checkIsAmong,
  create: createDeclaration,
};

export { checkIsOverrideLevel, Declaration, OverrideLevel };
