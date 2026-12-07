import { afterEach, describe, expect, it } from 'bun:test';

import { cleanup, render, screen } from '@testing-library/react';
import { FrameworkProvider } from 'fumadocs-core/framework';
import { RootProvider } from 'fumadocs-ui/provider/base';

import { SearchTrigger } from '#/libs/ui';

import { TRANSLATIONS } from '../translations.constants';

afterEach(cleanup);

const readRootAddress = (): string => '/';

const readNoParams = (): Record<string, string> => ({});

const createStaticRouter = (): {
  push: () => void;
  refresh: () => void;
} => ({
  push: (): void => undefined,
  refresh: (): void => undefined,
});

describe('translations', () => {
  it('should relabel the library pieces when the root provides them', () => {
    // Arrange
    const i18n = {
      translations: TRANSLATIONS,
    };

    // Act
    render(
      <FrameworkProvider
        useParams={readNoParams}
        usePathname={readRootAddress}
        useRouter={createStaticRouter}
      >
        <RootProvider
          i18n={i18n}
          theme={{
            enabled: false,
          }}
        >
          <SearchTrigger />
        </RootProvider>
      </FrameworkProvider>,
    );

    // Assert
    // Why: The one golden case of a label the root provider relabels.
    expect(screen.getByRole('button').getAttribute('aria-label')).toBe('Open search');
  });
});
