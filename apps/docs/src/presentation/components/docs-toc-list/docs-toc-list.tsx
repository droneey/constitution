import type { ReactElement } from 'react';

import type { TocHeading } from '#/libs/ui';
import { Toc, useTocItems } from '#/libs/ui';

import { SECTION_DEPTH, TocLevel } from './docs-toc-list.constants';

interface DocsTocListProps {
  onSelect?: () => void;
}

const readLevel = (heading: TocHeading): TocLevel =>
  heading.depth <= SECTION_DEPTH ? TocLevel.Section : TocLevel.Entry;

export function DocsTocList({ onSelect }: DocsTocListProps): ReactElement {
  const headings = useTocItems();

  return (
    <Toc.ScrollArea>
      <div
        className='relative flex flex-col'
        data-testid='toc-list'
        data-toc-list=''
      >
        {headings.map((heading) => (
          <Toc.Item
            className='text-text-muted transition-colors duration-(--motion-feedback-base--duration) ease-(--motion-feedback-base--timing-function) hover:text-text-primary data-[active=true]:text-text-accent'
            data-level={readLevel(heading)}
            href={heading.url}
            key={heading.url}
            onClick={onSelect}
          >
            <span data-toc-text=''>{heading.title}</span>
          </Toc.Item>
        ))}
      </div>
    </Toc.ScrollArea>
  );
}
