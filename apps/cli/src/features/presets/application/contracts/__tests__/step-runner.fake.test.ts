import { createMemoryProject } from './memory-project.fixtures';
import { createStepRunnerFake } from './step-runner.fake';
import { runStepRunnerSuite } from './step-runner.suite';

runStepRunnerSuite({
  lay: (files) => {
    const memory = createMemoryProject({
      files,
    });

    return {
      project: '/memory',
      readText: (path) => memory.files.get(path),
      runner: createStepRunnerFake(memory),
    };
  },
  name: 'the step runner fake',
});
