import type { ReactElement } from 'react';

import { Box, Static } from 'ink';

import type { StepContent } from '../../../text';
import { StepStatus } from '../../../text';
import { Step } from '../step';

interface TaskListProps {
  readonly statusLabels: Readonly<Record<StepStatus, string>>;
  readonly steps: readonly StepContent[];
}

const IS_SETTLED: Readonly<Record<StepStatus, boolean>> = {
  [StepStatus.Pending]: false,
  [StepStatus.Running]: false,
  [StepStatus.Done]: true,
  [StepStatus.Failed]: true,
  [StepStatus.Warned]: true,
  [StepStatus.Skipped]: true,
} as const;

const checkIsSettled = (step: StepContent): boolean => IS_SETTLED[step.status];

/**
 * Draws the same content as `formatTaskList`. A settled step is written once, above the rest, and
 * never redrawn, so it stays in the scrollback and must not change again; the others are redrawn on
 * each change. Each label must be unique: it names its step. `statusLabels` are what a screen
 * reader says for each status, in the run's language.
 */
function TaskList({ statusLabels, steps }: TaskListProps): ReactElement {
  return (
    <Box
      aria-role='list'
      flexDirection='column'
    >
      <Static items={steps.filter(checkIsSettled)}>
        {(step): ReactElement => (
          <Step
            key={step.label}
            statusLabel={statusLabels[step.status]}
            step={step}
          />
        )}
      </Static>
      {steps
        .filter((step) => !checkIsSettled(step))
        .map((step) => (
          <Step
            key={step.label}
            statusLabel={statusLabels[step.status]}
            step={step}
          />
        ))}
    </Box>
  );
}

export { TaskList };
