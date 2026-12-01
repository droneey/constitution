import { ProjectFolder } from '../../../domain/shared/value-objects';
import { createHookRunnerFake } from './hook-runner.fake';
import { runHookRunnerSuite } from './hook-runner.suite';

runHookRunnerSuite({
  lay: () => ({
    project: ProjectFolder.require('/memory'),
    runner: createHookRunnerFake(),
  }),
  name: 'the hook runner fake',
});
