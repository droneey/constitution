import type { Version } from '#/kernel/value-objects';

import { createFakeRulesSource } from '../../../../../__tests__/rules-source.fake';
import { createFakeWorkingTree } from '../../../../../__tests__/working-tree.fake';
import type { ConfigurationsReport } from '../../../../../domain/session-digest/entities';
import { ConfigurationsCheckStatus } from '../../../../../domain/session-digest/entities';
import type { DeclaredRules, WorkingTree } from '../../../../contracts';
import type { digestSession } from '../digest-session.use-case';

const unchecked: ConfigurationsReport = {
  reason: 'cannot list the presets',
  status: ConfigurationsCheckStatus.Unchecked,
};

interface SessionPortsInput {
  readonly core?: string | Error;
  readonly rules?: DeclaredRules;
  readonly version?: Version | undefined;
  readonly workingTree?: WorkingTree;
}

const createSessionPorts = (
  input: SessionPortsInput = {},
): Pick<Parameters<typeof digestSession>[0], 'source' | 'workingTree'> => {
  const { workingTree, ...source } = input;

  return {
    source: createFakeRulesSource(source),
    workingTree: workingTree ?? createFakeWorkingTree(),
  };
};

export { createSessionPorts, unchecked };
