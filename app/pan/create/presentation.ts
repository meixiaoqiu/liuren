import type { withPeople } from '../../../src/core/index.js';
import type { createKnowledgeRegistry } from '../../../src/core/index.js';

type Pan = ReturnType<typeof withPeople>;
type Evaluation = ReturnType<ReturnType<typeof createKnowledgeRegistry>['evaluate']>;

export function displayPan(pan: Pan) {
  const { context, ...chart } = pan;
  return { ...chart, context: { people: context.people.map(({ role, gender, nianming, xingnian, xingnian_gan }) =>
    ({ role, gender, nianming, xingnian, xingnian_gan })) } };
}

type Presentation = Pick<ReturnType<typeof createKnowledgeRegistry>, 'presentKeJing' | 'presentBiFa'>;

export function displayRules({ kejing, bifa }: Evaluation, presentation?: Presentation) {
  return {
    matches: kejing.matches.filter(match => presentation || match.code !== 'sanchuan.tianpan_shunchuan')
      .map(hit => {
        const { name, description, guaSymbol, xiang, evidence, isPrimary } = hit;
        const details = presentation?.presentKeJing?.(hit);
        return {
        name, description, guaSymbol, xiang, isPrimary,
        evidence: details ? {} : evidence,
        details: details ?? [],
      }; }),
    coverageNotices: kejing.coverageNotices,
    notEvaluated: kejing.notEvaluated.map(({ name, notice }) => ({ name, notice })),
    bifa: bifa.map(hit => ({ name: hit.name, pending: hit.pending_routes.length > 0,
      details: presentation?.presentBiFa?.(hit) ?? [] })),
  };
}
