import { afterEach, describe, expect, it } from 'bun:test';

import { cleanup, screen } from '@testing-library/react';
import { RootProvider } from 'fumadocs-ui/provider/base';

import { SearchTrigger } from '#/libs/ui';

import { renderInDocs } from '../../__tests__/docs.fixtures';
import { TRANSLATIONS } from '../translations.constants';

afterEach(cleanup);

describe('translations', () => {
  it('should relabel the library pieces when the root provides them', async () => {
    // Act
    await renderInDocs(
      <RootProvider
        i18n={{
          translations: TRANSLATIONS,
        }}
        theme={{
          enabled: false,
        }}
      >
        <SearchTrigger />
      </RootProvider>,
    );

    // Assert
    // Why: The one golden case of a label the root provider relabels.
    expect(screen.getByRole('button').getAttribute('aria-label')).toBe('Open search');
  });
});
