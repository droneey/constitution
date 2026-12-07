const ICONS_BY_ADDRESS: Readonly<Record<string, string>> = {
  '': 'BookOpenText',
  '/core:authoring#rule-placed-in-the-slice-of-what-it-governs': 'MapPin',
  '/decisions': 'Scale',
  '/glossary': 'BookA',
  '/guides/check-in-ci': 'GitPullRequest',
  '/guides/declare-the-books': 'Blocks',
  '/guides/override-a-rule': 'ChevronsDown',
  '/guides/upgrade': 'CircleArrowUp',
  '/guides/wire-the-tools': 'SlidersHorizontal',
  '/guides/write-a-book': 'Package',
  '/how-it-works': 'Workflow',
  '/quick-start': 'SquareTerminal',
  '/reference/book': 'FileText',
  '/reference/declaration': 'FileCode',
  '/reference/plugin': 'Plug',
  '/reference/presets': 'Settings2',
  '/reference/skills': 'SquareSlash',
  '/reference/templates': 'Files',
  '/reference/terms': 'Tags',
} as const;

export { ICONS_BY_ADDRESS };
