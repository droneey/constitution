import type { Finding, FindingCode, LawFamily } from '../finding.value-object';
import { createFinding } from '../finding.value-object';

const prepareFinding =
  (family: LawFamily, code: FindingCode) =>
  (subject: string, ...detail: readonly string[]): Finding =>
    createFinding(family, code, {
      detail,
      subject,
    });

const writeMeanings = (findings: readonly Finding[]): readonly string[] =>
  findings.map((finding) =>
    [
      finding.code,
      finding.subject,
      ...finding.detail,
    ].join(' | '),
  );

const listOfCode = (findings: readonly Finding[], code: FindingCode): readonly Finding[] =>
  findings.filter((finding) => finding.code === code);

export { listOfCode, prepareFinding, writeMeanings };
