import { RecordId } from '../../record/value-objects';
import type { BookId, BookItem } from '../../shelf/value-objects';

interface OverrideFields {
  readonly level: string | undefined;
  readonly reason: string | undefined;
}

interface RuleOverrideRecord extends OverrideFields {
  readonly rule: string;
}

interface ChapterOverrideRecord extends OverrideFields {
  readonly chapter: string;
}

type OverrideRecord = ChapterOverrideRecord | RuleOverrideRecord;

interface DeclarationRecord {
  readonly books: readonly BookItem[];
  readonly chapters: readonly string[];
  readonly exclude: readonly string[];
  readonly name: string;
  readonly overrides: readonly OverrideRecord[];
}

interface RuleReference {
  readonly book: BookId;
  readonly rule: string;
}

interface ChapterReference {
  readonly book: BookId;
  readonly chapter: string;
}

const checkIsChapterOverride = (override: OverrideRecord): override is ChapterOverrideRecord =>
  'chapter' in override;

const getOverrideName = (override: OverrideRecord): string =>
  checkIsChapterOverride(override) ? override.chapter : override.rule;

const readOverrides = (
  record: DeclarationRecord,
): readonly (RuleReference & {
  readonly level: string | undefined;
})[] =>
  record.overrides.flatMap((override) => {
    const qualified = checkIsChapterOverride(override)
      ? undefined
      : RecordId.readQualified(override.rule);

    return qualified === undefined
      ? []
      : [
          {
            book: qualified.book,
            level: override.level,
            rule: qualified.id,
          },
        ];
  });

const readChapterOverrides = (
  record: DeclarationRecord,
): readonly (ChapterReference & {
  readonly level: string | undefined;
  readonly name: string;
})[] =>
  record.overrides.filter(checkIsChapterOverride).flatMap((override) => {
    const qualified = RecordId.readQualified(override.chapter);

    return qualified === undefined
      ? []
      : [
          {
            book: qualified.book,
            chapter: qualified.local,
            level: override.level,
            name: override.chapter,
          },
        ];
  });

const DeclarationRecord = {
  readChapterOverrides,
  readOverrides,
};

export type { ChapterReference, OverrideRecord, RuleReference };
export { DeclarationRecord, getOverrideName };
