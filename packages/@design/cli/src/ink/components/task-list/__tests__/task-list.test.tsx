import { describe, expect, it } from 'bun:test';

import { formatGolden, readGoldenFileText } from '#/__tests__/golden.fixtures';
import {
  readScreenReaderOutput,
  renderWithTheme,
  STATUS_LABELS,
} from '#/ink/__tests__/ink.fixtures';
import { StepStatus } from '#/text';

import { TaskList } from '../task-list';

const readFirstFrame = (status: StepStatus): string | undefined =>
  renderWithTheme(
    <TaskList
      statusLabels={STATUS_LABELS}
      steps={[
        {
          label: 'lint',
          status: StepStatus.Pending,
        },
        {
          label: 'test',
          status,
        },
      ]}
    />,
  ).frames[0];

const readOutOf = (status: StepStatus): string =>
  readScreenReaderOutput(
    <TaskList
      statusLabels={STATUS_LABELS}
      steps={[
        {
          label: 'lint',
          status,
        },
      ]}
    />,
  );

describe('TaskList', () => {
  it('should draw the settled steps once above the steps still to settle, and read out each step with the label of its status, the settled ones first, as the golden file shows them', async () => {
    // Act
    const golden = formatGolden({
      'a pending step': readFirstFrame(StepStatus.Pending),
      'a running step': readFirstFrame(StepStatus.Running),
      'a done step': readFirstFrame(StepStatus.Done),
      'a failed step': readFirstFrame(StepStatus.Failed),
      'a warned step': readFirstFrame(StepStatus.Warned),
      'a skipped step': readFirstFrame(StepStatus.Skipped),
      'read out, a done step': readOutOf(StepStatus.Done),
      'read out, a running step': readOutOf(StepStatus.Running),
    });

    // Assert
    expect(golden).toBe(await readGoldenFileText(new URL('task-list.golden.txt', import.meta.url)));
  });
});
