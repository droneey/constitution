import { describe, expect, it } from 'bun:test';

import { codeToHtml } from 'shiki';

import { codeTheme, createTokenKindsTransformer } from '../code-tokens.adapter';

describe('createTokenKindsTransformer', () => {
  it.each([
    {
      code: "const a = 'b'; // c",
      condition: 'each token of a kind',
      expected:
        '<pre class="shiki shiki-themes code-tokens" tabindex="0"><code><span class="line"><span data-token="keyword">const</span><span data-token="constant"> a</span><span data-token="keyword"> =</span><span data-token="string-expression"> \'b\'</span><span>; </span><span data-token="comment">// c</span></span></code></pre>',
      lang: 'ts',
    },
    {
      code: 'plain',
      condition: 'text of no kind',
      expected:
        '<pre class="shiki shiki-themes code-tokens" tabindex="0"><code><span class="line"><span>plain</span></span></code></pre>',
      lang: 'text',
    },
  ])(
    'should mark $condition by a data attribute and write no style',
    async ({ code, expected, lang }) => {
      // Act
      const html = await codeToHtml(code, {
        defaultColor: 'light',
        lang,
        themes: {
          light: codeTheme,
        },
        transformers: [
          createTokenKindsTransformer(),
        ],
      });

      // Assert
      expect(html).toBe(expected);
    },
  );
});
