const WRITE_SUMMARY = 'Write the files the books set.';
const writeDescription = [
  "Write the files the books set: each unit's presets.gen/ whole, and the books' leaves in the project's own files.",
  'It holds back what git cannot restore, a file of presets.gen/ nobody generated or a leaf overwritten in a root file',
  'untracked or changed since its last commit: it lists them, then asks on a terminal and refuses elsewhere.',
  '`constitution presets check` shows what a write would change, and changes nothing.',
  '',
  'Examples:',
  '  constitution presets write',
  '  constitution presets write --project apps/web',
  '  constitution presets write --force --json',
].join('\n');
const WRITE_PROJECT_OPTION = 'the project to write, from its root (default: the working folder)';
const WRITE_FORCE_OPTION = 'write what git cannot restore too, without asking';
const WRITE_JSON_OPTION = 'print the result as one JSON document';
const WRITE_ANYWAY = 'write them anyway? [y/N] ';

export {
  WRITE_ANYWAY,
  WRITE_FORCE_OPTION,
  WRITE_JSON_OPTION,
  WRITE_PROJECT_OPTION,
  WRITE_SUMMARY,
  writeDescription,
};
