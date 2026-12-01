const CHECK_SUMMARY = 'Check that the files the books set hold what a write would write.';
const checkDescription = [
  'Check that the files the books set hold what `constitution presets write` would write; it changes nothing.',
  '',
  'Examples:',
  '  constitution presets check',
  '  constitution presets check --project apps/web',
  '  constitution presets check --json',
].join('\n');
const CHECK_PROJECT_OPTION = 'the project to check, from its root (default: the working folder)';
const CHECK_JSON_OPTION = 'print the differences as one JSON document';

export { CHECK_JSON_OPTION, CHECK_PROJECT_OPTION, CHECK_SUMMARY, checkDescription };
