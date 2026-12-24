import type { Finding } from '@droneey/constitution-model';
import { FindingCode, LawFamily } from '@droneey/constitution-model';

const finding: Finding = {
  code: FindingCode.LeafClash,
  detail: [],
  family: LawFamily.PresetEntries,
  subject: 'a-rule',
};

export { finding };
