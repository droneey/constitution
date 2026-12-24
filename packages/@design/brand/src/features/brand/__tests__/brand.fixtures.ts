// Why: YAML's null, which brand.yaml writes for a badge that is its value alone.
const yamlNull: unknown = JSON.parse('null');

const brandFields = {
  version: 1,
  wordmark: [
    'Con',
    'stitution',
  ],
  tagline: 'The rules every repository is built by',
  accent: {
    from: 85,
    to: 65,
  },
  motif: '\n  <path d="M0 0h96"/>\n',
  badges: {
    'claude-code': {
      label: 'made for',
      value: 'Claude Code',
    },
    license: {
      label: yamlNull,
      value: 'MIT',
    },
  },
};

export { brandFields, yamlNull };
