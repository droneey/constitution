import type { Files } from '../../../../../__tests__/constitution.fixtures';
import { loadedOf } from '../../../../../application/use-cases/queries/check/__tests__/check.fixtures';
import { BlockGraph } from '../../../../block-graph/entities';
import { Constitution } from '../../../../constitution/entities';
import type { CheckInput } from '../check.types';

const checkInputOf = (
  files: Readonly<Files>,
  repositoryFiles: Readonly<Files> = files,
): CheckInput => {
  const { constitution, findings } = loadedOf(files, repositoryFiles);

  if (findings.length > 0) {
    throw new Error(
      `The fixture does not load: ${findings.map((finding) => `${finding.path}: ${finding.code} ${JSON.stringify(finding.details)}`).join('; ')}`,
    );
  }

  return {
    graph: BlockGraph.create(constitution.blocks),
    constitution,
    model: Constitution.modelOf(constitution),
  };
};

export { checkInputOf };
