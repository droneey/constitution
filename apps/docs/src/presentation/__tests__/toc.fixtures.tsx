import type { ReactElement } from 'react';

import type { RenderResult } from '@testing-library/react';
import { render } from '@testing-library/react';

import type { TocHeading } from '#/libs/ui';
import { Toc } from '#/libs/ui';

import { createTocFixture } from './docs.fixtures';

const renderOnPage = (ui: ReactElement, toc: TocHeading[] = createTocFixture()): RenderResult =>
  render(
    <Toc toc={toc}>
      {createTocFixture().map((heading) => (
        <section
          id={heading.url.slice(1)}
          key={heading.url}
        />
      ))}
      {ui}
    </Toc>,
  );

export { renderOnPage };
