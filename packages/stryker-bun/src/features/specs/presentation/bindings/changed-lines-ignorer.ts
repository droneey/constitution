import { relative } from 'node:path';

import type { FileDescriptions } from '@stryker-mutator/api/core';
import type { Ignorer, NodePath } from '@stryker-mutator/api/ignore';

import type { FindMutationScopeUseCase } from '../../application/use-cases/queries';
import { MutationScope } from '../../domain/mutation-scope/value-objects';
import { UnitRelativePath } from '../../domain/unit-specs/value-objects';
import { OUTSIDE_CHANGE_REASON } from './changed-lines-ignorer.messages.ts';
import { nodePathSchema } from './dtos/node-path.dto.ts';

interface ChangedLinesIgnorerDependencies {
  // Why: Stryker's account of each file of the run, by its full path, and whether it mutates it.
  readonly fileDescriptions: FileDescriptions;
  readonly findMutationScope: FindMutationScopeUseCase;
  readonly unitFolderPath: string;
}

// Why: Stryker leaves out a node with every node inside it, so only a node none of whose lines the
// change touched is left out; a node it cannot place, without a file or lines, is kept.
const createChangedLinesIgnorer = (dependencies: ChangedLinesIgnorerDependencies): Ignorer => {
  const scope = dependencies.findMutationScope(
    new Set(
      Object.entries(dependencies.fileDescriptions)
        .filter(([, { mutate }]) => mutate !== false)
        .map(([fileName]) => relative(dependencies.unitFolderPath, fileName))
        .filter(UnitRelativePath.checkIs),
    ),
  );

  return {
    shouldIgnore: (path: NodePath): string | undefined => {
      const parsing = nodePathSchema.safeParse(path);

      if (!parsing.success) {
        return undefined;
      }

      const filePath = relative(dependencies.unitFolderPath, parsing.data.hub.file.opts.filename);
      const { loc } = parsing.data.node;

      return UnitRelativePath.checkIs(filePath) &&
        !MutationScope.checkReaches(scope, filePath, {
          firstLine: loc.start.line,
          lastLine: loc.end.line,
        })
        ? OUTSIDE_CHANGE_REASON
        : undefined;
    },
  };
};

export { createChangedLinesIgnorer };
