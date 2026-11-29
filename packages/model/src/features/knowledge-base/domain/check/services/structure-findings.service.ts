import type { ReadBook } from '../../book/value-objects';
import { ConceptGraph } from '../../concept/value-objects';
import type { ContentsQuestion } from '../../contents/value-objects';
import { createBookContents } from '../../contents/value-objects';
import type { Finding } from '../../finding/value-objects';
import {
  listNoPlaceFindings,
  listWithoutEffectFindings,
  listWrongTypeFindings,
} from '../../parameter/services';
import {
  listConceptlessFindings,
  listNothingFindings,
  listUseFindings,
} from '../../record/services';
import {
  listRulePlacementFindings,
  listTighteningFindings,
  listTightensScopeFindings,
} from '../../rule/services';
import {
  listMisplacedFindings,
  listScopeFindings,
  listWithImpliedFindings,
} from '../../scope/services';
import { mapById } from '../../shared/utils';
import { listRequiresFindings } from '../../shelf/services';

const listStructureFindings = (read: ReadBook, question: ContentsQuestion): readonly Finding[] => {
  const contents = createBookContents(read, question);

  return [
    ...listScopeFindings(contents),
    ...listNothingFindings(contents),
    ...listConceptlessFindings(read.markers),
    ...listWithImpliedFindings(contents),
    ...listMisplacedFindings(contents),
    ...listRulePlacementFindings(contents.shelf, read.rules, mapById(read.concepts)),
    ...listUseFindings(read, contents.references),
    ...listWrongTypeFindings(read),
    ...listNoPlaceFindings(read, question.values),
    ...listTighteningFindings(contents),
    ...listTightensScopeFindings(contents),
    ...[
      ...contents.parameters.keys(),
    ].flatMap((parameter) => listWithoutEffectFindings(contents, parameter)),
    ...listRequiresFindings(contents.shelf),
    ...ConceptGraph.listCycleFindings(contents.concepts),
  ];
};

export { listStructureFindings };
