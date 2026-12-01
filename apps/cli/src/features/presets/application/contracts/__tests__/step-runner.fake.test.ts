import { ProjectFolder } from '../../../domain/shared/value-objects';
import { createMemoryProject } from './memory-project.fixtures';
import { createStepRunnerFake } from './step-runner.fake';
import { runStepRunnerSuite } from './step-runner.suite';

runStepRunnerSuite({
  lay: (files) => {
    const memory = createMemoryProject({
      files,
    });

    return {
      project: ProjectFolder.require('/memory'),
      readText: (path) => memory.files.get(path),
      runner: createStepRunnerFake(memory),
    };
  },
  name: 'the step runner fake',
});
