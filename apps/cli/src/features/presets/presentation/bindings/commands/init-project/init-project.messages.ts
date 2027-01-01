const INIT_SUMMARY = 'Start the Constitution in a project: write its first constitution.yaml.';
const initDescription = [
  'Write the first constitution.yaml of a project, which follows the standard book, then do what `constitution write` does. It changes nothing in a project that has one.',
  '',
  'List the chapters the project needs in that file afterwards, and run `constitution write`.',
  '',
  'Examples:',
  '  constitution init',
  '  constitution init --project ../shop',
].join('\n');
const INIT_PROJECT_OPTION = 'the project to start, from its root (default: the working folder)';

export { INIT_PROJECT_OPTION, INIT_SUMMARY, initDescription };
