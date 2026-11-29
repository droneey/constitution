import { createMemoryProject } from './memory-project.fixtures';
import { createVersionControlFake } from './version-control.fake';
import { runVersionControlSuite } from './version-control.suite';

runVersionControlSuite({
  lay: (start) => ({
    project: '/memory',
    versionControl: createVersionControlFake(createMemoryProject(start)),
  }),
  name: 'the version control fake',
});
