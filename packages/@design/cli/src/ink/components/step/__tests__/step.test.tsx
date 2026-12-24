import { describe, expect, it } from 'bun:test';

import type { ReactElement } from 'react';

import { render } from 'ink-testing-library';

import { formatGolden, readGoldenFileText } from '#/__tests__/golden.fixtures';
import { createPlainTheme } from '#/__tests__/theme.fixtures';
import { readScreenReaderOutput, renderFrame, STATUS_LABELS } from '#/ink/__tests__/ink.fixtures';
import type { StepContent } from '#/text';
import { StepStatus } from '#/text';

import { Step } from '../step';

const settled = {
  label: 'lint',
  status: StepStatus.Done,
};

const running = {
  label: 'test',
  status: StepStatus.Running,
};

const moving = createPlainTheme({
  isMotionReduced: false,
});

const createStep = (step: StepContent): ReactElement => (
  <Step
    statusLabel={STATUS_LABELS[step.status]}
    step={step}
  />
);

describe('Step', () => {
  it('should draw the symbol, the label and the detail of a step, a spinner only while it runs and the theme moves, and read out its status and whether it is busy, as the golden file shows them', async () => {
    // Act
    const golden = formatGolden({
      'a settled step with a detail': renderFrame(
        createStep({
          ...settled,
          detail: '3 files',
          label: 'format',
        }),
      ),
      'a running step while the theme moves': renderFrame(createStep(running), moving),
      'a running step while the theme holds still': renderFrame(createStep(running)),
      'a settled step while the theme moves': renderFrame(createStep(settled), moving),
      'a running step with no theme': render(createStep(running)).lastFrame(),
      'read out, a settled step': readScreenReaderOutput(createStep(settled)),
      'read out, a running step': readScreenReaderOutput(createStep(running)),
    });

    // Assert
    expect(golden).toBe(await readGoldenFileText(new URL('step.golden.txt', import.meta.url)));
  });
});
