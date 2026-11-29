import type { Finding, FindingCode } from '../finding.value-object';

const readMeanings = (findings: readonly Finding[]): readonly (readonly string[])[] =>
  findings.map((finding) => [
    finding.code,
    finding.subject,
    ...finding.detail,
  ]);

const listOfCode = (findings: readonly Finding[], code: FindingCode): readonly Finding[] =>
  findings.filter((finding) => finding.code === code);

export { listOfCode, readMeanings };
