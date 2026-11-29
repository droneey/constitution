import { RecordId } from '../record-id.value-object';

type QualifiedId = NonNullable<ReturnType<typeof RecordId.readQualified>>['id'];

const qualifiedIdOf = (text: string): QualifiedId => {
  if (!RecordId.checkIsQualified(text)) {
    throw new RangeError('A qualified id names its book');
  }

  return text;
};

export { qualifiedIdOf };
