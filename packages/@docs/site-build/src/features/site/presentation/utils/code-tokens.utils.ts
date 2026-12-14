import type { ShikiTransformer } from 'shiki';
import { createCssVariablesTheme } from 'shiki';

// Why: each token names its kind by a variable of this theme,
// which the transformer turns into a data attribute,
// so the site's stylesheet colors code from the design tokens and no token carries a style.
const codeTheme = createCssVariablesTheme({
  name: 'code-tokens',
});

const TOKEN_VARIABLE = /var\(--shiki-token-([a-z-]+)\)/;

const createTokenKindsTransformer = (): ShikiTransformer => ({
  pre(node): void {
    node.properties.style = undefined;
  },
  span(node): void {
    node.properties.dataToken = TOKEN_VARIABLE.exec(String(node.properties.style))?.[1];
    node.properties.style = undefined;
  },
});

export { codeTheme, createTokenKindsTransformer };
