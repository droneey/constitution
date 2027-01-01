const CHECK_SUMMARY = "Check a project's declarations, its own books and the files the books set.";
const checkDescription = [
  "Check each unit's declaration against its books, each book of the project itself by the laws of a book, and that the files the books set hold what `constitution write` would write. It changes nothing.",
  '',
  'Examples:',
  '  constitution check',
  '  constitution check --project ../shop',
  '  constitution check --json',
].join('\n');
const CHECK_PROJECT_OPTION = 'the project to check, from its root (default: the working folder)';
const CHECK_JSON_OPTION = 'print the findings and the differences as one JSON document';

export { CHECK_JSON_OPTION, CHECK_PROJECT_OPTION, CHECK_SUMMARY, checkDescription };
