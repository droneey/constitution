import type { LucideIcon } from 'lucide-react';
import {
  Blocks,
  BookA,
  BookOpenText,
  ChevronsDown,
  CircleArrowUp,
  Code,
  FileCode,
  Files,
  FileText,
  GitPullRequest,
  MapPin,
  MonitorSmartphone,
  Package,
  Plug,
  Scale,
  ScrollText,
  Settings2,
  Shapes,
  SlidersHorizontal,
  SquareSlash,
  SquareTerminal,
  Tags,
  Workflow,
  Wrench,
} from 'lucide-react';

import type { BaseSlots } from '#/libs/ui';
import { SearchTrigger, Sidebar } from '#/libs/ui';

import { DocsSidebarFieldsWidget } from '../docs-sidebar-fields-widget';
import { DocsSidebarWidget } from '../docs-sidebar-widget';

const searchTrigger: BaseSlots['searchTrigger'] = {
  full: DocsSidebarFieldsWidget,
  sm: SearchTrigger,
};

const sidebar = {
  // Why: the page keeps one sidebar at every width, so it draws no drawer.
  drawer: (): undefined => undefined,
  main: DocsSidebarWidget,
  provider: Sidebar.Provider,
};

// Why: the navigation names each icon; only the icons it names are bundled.
const navigationIcons: Readonly<Record<string, LucideIcon>> = {
  Blocks,
  BookA,
  BookOpenText,
  ChevronsDown,
  CircleArrowUp,
  Code,
  FileCode,
  FileText,
  Files,
  GitPullRequest,
  MapPin,
  MonitorSmartphone,
  Package,
  Plug,
  Scale,
  ScrollText,
  Settings2,
  Shapes,
  SlidersHorizontal,
  SquareSlash,
  SquareTerminal,
  Tags,
  Workflow,
  Wrench,
};

export { navigationIcons, searchTrigger, sidebar };
