import type { Requirement } from '../../shelf/value-objects';
import { ChapterId } from '../../shelf/value-objects';
import type { RuleReference } from './declaration-record.value-object';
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
  readonly off: readonly RuleReference[];
}

const createDeclaration = (record: DeclarationRecord): Declaration => {
  const overrides = DeclarationRecord.readOverrides(record);

  return {
    books: record.books,
    chapters: new Set(ChapterId.readAll(record.chapters)),
    lowered: overrides.filter((override) => override.level === OverrideLevel.Should),
    off: overrides.filter((override) => override.level === OverrideLevel.Off),
  };
};

const Declaration = {
  create: createDeclaration,
};

export { checkIsOverrideLevel, Declaration, OverrideLevel };
