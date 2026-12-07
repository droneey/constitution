import { NO_DEFECT_LOG_VARIABLE } from '#/presentation/constants';

const programDescription = [
  'The rules a repository is built by: it writes and checks the files its books set.',
  '',
  'Examples:',
  '  constitution presets check',
  '  constitution presets write --project apps/web',
  '',
  'A defect that stops a run is logged to the file its message names;',
  `set ${NO_DEFECT_LOG_VARIABLE} to turn that log off.`,
].join('\n');

export { programDescription };
