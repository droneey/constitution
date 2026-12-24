import type { TextSpan } from '../statement-marks.value-object';
import { PartKind } from '../statement-marks.value-object';

interface CodePart<TPart> {
  readonly kind: PartKind.Code;
  readonly parts: readonly TPart[];
}

const buildTextPart = (text: string): TextSpan => ({
  kind: PartKind.Text,
  text,
});

const buildCodePart = <TPart>(...parts: readonly TPart[]): CodePart<TPart> => ({
  kind: PartKind.Code,
  parts,
});

export { buildCodePart, buildTextPart };
