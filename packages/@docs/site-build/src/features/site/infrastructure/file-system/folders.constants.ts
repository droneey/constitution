import type { Layer } from '@droneey/constitution-model';

import type { SidebarFolder } from '../../domain/layout/types';

type FolderHeading = Pick<SidebarFolder, 'icon' | 'title'>;

const LAYER_FOLDERS = {
  core: {
    icon: 'ScrollText',
    title: 'Core',
  },
  capabilities: {
    icon: 'Shapes',
    title: 'Capabilities',
  },
  implementations: {
    icon: 'Wrench',
    title: 'Implementations',
  },
  languages: {
    icon: 'Code',
    title: 'Languages',
  },
  platforms: {
    icon: 'MonitorSmartphone',
    title: 'Platforms',
  },
} as const satisfies Readonly<Record<`${Layer}`, FolderHeading>>;

export { LAYER_FOLDERS };
