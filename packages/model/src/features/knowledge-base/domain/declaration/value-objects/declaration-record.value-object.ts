import { RecordId } from '../../record/value-objects';
import type { BookId, Requirement } from '../../shelf/value-objects';

interface OverrideRecord {
  readonly level: string | undefined;
  readonly reason: string | undefined;
  readonly rule: string;
}

interface DeclarationRecord {
  readonly books: readonly Requirement[];
  readonly chapters: readonly string[];
  readonly data: readonly string[];
  readonly name: string;
  readonly overrides: readonly OverrideRecord[];
}

interface RuleReference {
  readonly book: BookId;
  readonly rule: string;
}

const readOverrides = (
  record: DeclarationRecord,
): readonly (RuleReference & {
  readonly level: string | undefined;
})[] =>
  record.overrides.flatMap((override) => {
    const qualified = RecordId.readQualified(override.rule);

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

const DeclarationRecord = {
  readOverrides,
};

export type { OverrideRecord, RuleReference };
export { DeclarationRecord };
