import { NO_DEFECT_LOG_VARIABLE } from '#/presentation/constants';

const DEFECT_MESSAGE =
  'constitution: a defect stopped the run; report it with the command line that ran it';

const programDescription = [
  'The rules a repository is built by: it writes the files its books set, and checks them and the books.',
  '',
  'Examples:',
  '  constitution init',
  '  constitution check',
  '  constitution write --project ../shop',
  '',
  'A defect that stops a run is logged to the file its message names;',
  `set ${NO_DEFECT_LOG_VARIABLE} to turn that log off.`,
].join('\n');

export { DEFECT_MESSAGE, programDescription };
