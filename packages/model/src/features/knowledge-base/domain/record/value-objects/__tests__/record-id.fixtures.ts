import { RecordId } from '../record-id.value-object';

type QualifiedId = NonNullable<ReturnType<typeof RecordId.readQualified>>['id'];

const buildQualifiedId = (text: string): QualifiedId => {
  if (!RecordId.checkIsQualified(text)) {
    throw new RangeError('A qualified id names its book');
  }

  return text;
};

export { buildQualifiedId };
