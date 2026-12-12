import type { UnitRelativePath } from '../../unit-specs/value-objects';

enum MutationScopeKind {
  Whole = 'whole',
  Change = 'change',
}

type MutationScope =
  | {
      readonly kind: MutationScopeKind.Whole;
    }
  | {
      readonly kind: MutationScopeKind.Change;
      // Why: each file the change edited,
      // with the lines of it as it is now that the change touched.
      readonly lineNumbersByPath: ReadonlyMap<UnitRelativePath, readonly number[]>;
      // Why: the files the change added, and those a changed spec proves, each mutated whole.
      readonly wholePaths: ReadonlySet<UnitRelativePath>;
    };

interface LineSpan {
  readonly firstLine: number;
  readonly lastLine: number;
}

const checkReaches = (scope: MutationScope, filePath: UnitRelativePath, span: LineSpan): boolean =>
  scope.kind === MutationScopeKind.Whole ||
  scope.wholePaths.has(filePath) ||
  scope.lineNumbersByPath
    .get(filePath)
    ?.some((lineNumber) => lineNumber >= span.firstLine && lineNumber <= span.lastLine) === true;

const MutationScope = {
  checkReaches,
};

export type { LineSpan };
export { MutationScope, MutationScopeKind };
