import { createProgressReporterFake } from './progress-reporter.fake';
import { describeProgressReporter } from './progress-reporter.suite';

describeProgressReporter('the progress reporter fake', () => {
  const reporter = createProgressReporterFake<string>();

  return {
    progresses: [
      'first',
      'second',
    ],
    readReported: () => reporter.reports,
    reported: [
      'first',
      'second',
    ],
    reporter,
  };
});
