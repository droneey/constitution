import type { ReadBook } from '../../book/value-objects';
import { BookValues } from '../../contents/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, FindingReason, LawFamily } from '../../finding/value-objects';
import { mapById } from '../../shared/utils';
import { coreChapter, Shelf } from '../../shelf/value-objects';
import type { ParameterRecord } from '../value-objects';
import { ParameterType } from '../value-objects';

const getValueType = (given: unknown): ParameterType | undefined => {
  if (typeof given === 'number') {
    return ParameterType.Number;
  }

  if (typeof given === 'string') {
    return ParameterType.Text;
  }

  return Array.isArray(given) ? ParameterType.List : undefined;
};

const listWrongTypeFindings = (read: ReadBook): readonly Finding[] => {
  const parameters = mapById(read.parameters);

  const checkIsWrong = (parameter: ParameterRecord | undefined, given: unknown): boolean =>
    parameter?.type !== undefined && given !== undefined && getValueType(given) !== parameter.type;

  return [
    ...read.parameters
      .filter((parameter) => checkIsWrong(parameter, parameter.fallback))
      .map((parameter) =>
        createFinding(LawFamily.Values, FindingCode.ValueOfWrongType, {
          detail: [
            FindingReason.Default,
          ],
          subject: parameter.id,
        }),
      ),
    ...read.chapters.flatMap((chapter) =>
      [
        ...chapter.sets,
      ]
        .filter(([parameter, setting]) => checkIsWrong(parameters.get(parameter), setting.value))
        .map(([parameter]) =>
          createFinding(LawFamily.Values, FindingCode.ValueOfWrongType, {
            detail: [
              FindingReason.Set,
              chapter.id,
            ],
            subject: parameter,
          }),
        ),
    ),
  ];
};

const listNoPlaceFindings = (read: ReadBook, values: BookValues): readonly Finding[] => {
  const homes = new Map(
    read.concepts.map((concept) => [
      concept.id,
      concept.place.chapter,
    ]),
  );
  const globMarkers = BookValues.listGlobMarkers(values, read.markers);

  return read.chapters.flatMap((chapter) => {
    const held = Shelf.closeChapters(values.shelf, [
      chapter.id,
    ]);
    const join = BookValues.createHeldJoin(values, {
      chapters: held,
      globMarkers,
    });

    return [
      ...chapter.sets,
    ].flatMap(([parameter, setting]) =>
      setting.holdsIn
        .filter(
          (concept) =>
            homes.has(concept) &&
            (homes.get(concept) === coreChapter || join.listMembers(concept).length === 0),
        )
        .map((concept) =>
          createFinding(LawFamily.Values, FindingCode.SetInNoPlace, {
            detail: [
              parameter,
              concept,
            ],
            subject: chapter.id,
          }),
        ),
    );
  });
};

export { listNoPlaceFindings, listWrongTypeFindings };
