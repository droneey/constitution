import { ProjectFolder } from '../../../domain/shared/value-objects';
import { createMemoryProject } from './memory-project.fixtures';
import { createVersionControlFake } from './version-control.fake';
import { runVersionControlSuite } from './version-control.suite';

runVersionControlSuite({
  lay: (start) => ({
    project: ProjectFolder.require('/memory'),
    versionControl: createVersionControlFake(
      createMemoryProject({
        ...start,
        files: {
          ...start.committed,
          ...start.files,
        },
      }),
    ),
  }),
  name: 'the version control fake',
});
