import type { TokenTransformed } from '@terrazzo/parser';

import { SUB_VALUE_SEPARATOR } from '../constants/index.ts';

const joinSubValueName = (variableName: string, subValueName: string): string =>
  `${variableName}${SUB_VALUE_SEPARATOR}${subValueName}`;

// Why: plugin-css gives every token it transforms the name of its variable.
const readVariableName = ({ localID }: TokenTransformed): string => String(localID);

export { joinSubValueName, readVariableName };
