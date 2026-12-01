import { ProjectFolder } from '../../../domain/shared/value-objects';
import { createMemoryProject } from './memory-project.fixtures';
import { createProjectFilesFake } from './project-files.fake';
import { runProjectFilesSuite } from './project-files.suite';

runProjectFilesSuite({
  lay: ({ files, links = {} }) => ({
    files: createProjectFilesFake(
      createMemoryProject({
        files,
        links: Object.keys(links),
      }),
    ),
    project: ProjectFolder.require('/memory'),
  }),
  name: 'the project files fake',
});
