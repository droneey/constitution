const ICONS_BY_ADDRESS: Readonly<Record<string, string>> = {
  '': 'BookOpenText',
  '/contributing': 'GitBranch',
  '/decisions': 'Scale',
  '/glossary': 'BookA',
  '/guides/check-in-ci': 'GitPullRequest',
  '/guides/declare-the-books': 'Blocks',
  '/guides/override-a-rule': 'ChevronsDown',
  '/guides/wire-the-tools': 'SlidersHorizontal',
  '/guides/write-a-book': 'Package',
  '/how-it-works': 'Workflow',
  '/quick-start': 'Rocket',
  '/reference/book': 'FileText',
  '/reference/command-line': 'SquareTerminal',
  '/reference/declaration': 'FileCode',
  '/reference/presets': 'Settings2',
  '/reference/vocabulary': 'Tags',
} as const;

export { ICONS_BY_ADDRESS };
