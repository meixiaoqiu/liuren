import type { withPeople } from '../../../src/core/index.js';
import type { createKnowledgeRegistry } from '../../../src/core/index.js';

type Pan = ReturnType<typeof withPeople>;
type Evaluation = ReturnType<ReturnType<typeof createKnowledgeRegistry>['evaluate']>;

export function displayPan(pan: Pan) {
  const { context, ...chart } = pan;
  return { ...chart, context: { people: context.people.map(({ role, gender, nianming, xingnian, xingnian_gan }) =>
    ({ role, gender, nianming, xingnian, xingnian_gan })) } };
}

type Presentation = Pick<ReturnType<typeof createKnowledgeRegistry>, 'presentKeJing' | 'presentGrid' | 'presentBiFa' | 'traceKeJing' | 'cardBiFa' | 'biFaCatalog' | 'keJingCatalog'>;

export function displayRules({ kejing, bifa }: Evaluation, presentation?: Presentation) {
  const lessons = presentation && new Map(presentation.keJingCatalog().map(entry => [entry.code, entry.slug]));
  const laws = presentation && new Map(presentation.biFaCatalog().map(entry => [entry.code, entry.slug]));
  return {
    matches: kejing.matches.filter(match => presentation || match.code !== 'sanchuan.tianpan_shunchuan')
      .map(hit => {
        const { name, description, gua, guaSymbol, xiang, evidence, isPrimary, marker, group } = hit;
        const trace = presentation?.traceKeJing?.(hit);
        const details = presentation?.presentKeJing?.(hit);
        const gridDetail = !trace ? presentation?.presentGrid?.(hit) : undefined;
        const slug = lessons?.get(hit.code);
        return {
          name, description, gua, guaSymbol, xiang, isPrimary,
          marker, group, href: slug ? '/kejing/' + slug : undefined,
          evidence: trace || details || gridDetail ? {} : evidence,
          details: trace || gridDetail ? [] : details ?? [],
          trace, gridDetail,
      }; }),
    coverageNotices: kejing.coverageNotices,
    notEvaluated: kejing.notEvaluated.map(({ name, notice }) => ({ name, notice })),
    bifa: bifa.map(hit => {
      const card = presentation?.cardBiFa?.(hit);
      const law = card && laws?.get(hit.code);
      return { name: hit.name, pending: hit.pending_routes.length > 0, details: presentation?.presentBiFa?.(hit) ?? [],
        card, href: law ? '/bifa/' + law : undefined };
    }),
  };
}
