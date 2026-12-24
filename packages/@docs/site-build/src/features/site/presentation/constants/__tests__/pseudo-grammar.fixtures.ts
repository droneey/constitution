import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

import { PSEUDO } from '../pseudo-grammar.constants';

export const readScopes = async (code: string): Promise<string[]> => {
  const highlighter = await createHighlighterCore({
    engine: createJavaScriptRegexEngine(),
    langs: [
      PSEUDO,
    ],
    themes: [
      {
        bg: '#ffffff',
        fg: '#000000',
        name: 'plain',
        settings: [],
        type: 'light',
      },
    ],
  });

  return highlighter
    .codeToTokensBase(code, {
      includeExplanation: 'scopeName',
      lang: 'pseudo',
      theme: 'plain',
    })
    .flatMap((line) =>
      line.flatMap((token) =>
        (token.explanation ?? []).map(
          ({ content, scopes }) =>
            `${content} | ${scopes.map(({ scopeName }) => scopeName).join(' ')}`,
        ),
      ),
    );
};
