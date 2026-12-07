const DIAGRAM_LANGUAGE = 'mermaid';

const DIAGRAM_COLOURS = {
  accent: 'var(--color-border-accent)',
  bg: 'var(--color-surface-base)',
  border: 'var(--color-border-accent)',
  fg: 'var(--color-text-primary)',
  line: 'var(--color-border-accent)',
  muted: 'var(--color-text-muted)',
  surface: 'var(--color-fill-accent-muted)',
} as const;

export { DIAGRAM_COLOURS, DIAGRAM_LANGUAGE };
