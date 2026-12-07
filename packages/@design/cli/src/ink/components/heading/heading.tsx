import type { ReactElement } from 'react';

import { Text } from 'ink';

import { formatHeading } from '../../../text';
import { useTheme } from '../../providers';

interface HeadingProps {
  readonly title: string;
}

/** Draws the title as `formatHeading` does. */
function Heading({ title }: HeadingProps): ReactElement {
  const theme = useTheme();

  return <Text>{formatHeading(theme, title)}</Text>;
}

export { Heading };
