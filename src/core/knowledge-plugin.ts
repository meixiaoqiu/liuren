import { biFaCatalog, keJingCatalog, keJingRuleDefinitions } from './knowledge.js';
import { evaluateKeJing, evaluateBiFa } from './knowledge-rules.js';
import type { PanData } from './pan-facts.js';

type DefaultEvaluation = ReturnType<typeof evaluateKeJing>;
type KeJingMatch = Omit<DefaultEvaluation['matches'][number], 'gua' | 'guaSymbol' | 'xiang'> & {
  gua: string | null; guaSymbol: string | null; xiang: string | null;
};
type KeJingEvaluation = Omit<DefaultEvaluation, 'matches'> & { matches: KeJingMatch[] };
export type BiFaHit = { code: string; name: string; evidence?: unknown; pending_routes: readonly string[] };
type Entry = ReturnType<typeof keJingCatalog>[number] | ReturnType<typeof biFaCatalog>[number];
export type PublicKnowledgeCase = {
  label: string; source?: string; reason?: string;
  datetime?: string; birth?: string; gender?: string; case_id?: string; status?: string;
  people?: { role: string; birth_datetime: string; gender: string }[];
};
export type KnowledgeContribution = {
  slug: string;
  ruleCodes: readonly string[];
  summary?: string;
  gua?: string | null;
  guaSymbol?: string | null;
  original?: { status: 'complete' | 'excerpt' | 'missing'; heading: string | null; content: string | null };
  cases?: PublicKnowledgeCase[];
  examples?: PublicKnowledgeCase[];
};
export type KnowledgePlugin<B extends BiFaHit = BiFaHit> = {
  keJingCodes: readonly string[];
  biFaCodes: readonly string[];
  evaluateKeJing(pan: PanData): Pick<KeJingEvaluation, 'matches' | 'notEvaluated'>;
  evaluateBiFa(pan: PanData): B[];
  lessons: readonly KnowledgeContribution[];
  laws: readonly KnowledgeContribution[];
  presentKeJing?(hit: KeJingEvaluation['matches'][number]): string[] | undefined;
  presentBiFa?(hit: BiFaHit): string[];
};

function catalog<T extends Entry>(entries: readonly T[], contributions: readonly KnowledgeContribution[], codes: ReadonlySet<string>) {
  const remaining = new Map<string, KnowledgeContribution>();
  const assigned = new Set<string>();
  for (const entry of contributions) {
    if (remaining.has(entry.slug) || !entry.ruleCodes.length || new Set(entry.ruleCodes).size !== entry.ruleCodes.length ||
        entry.ruleCodes.some(code => !codes.has(code) || assigned.has(code))) {
      throw new Error('Invalid knowledge contribution: ' + entry.slug);
    }
    for (const code of entry.ruleCodes) assigned.add(code);
    remaining.set(entry.slug, structuredClone(entry));
  }
  const merged = entries.map(entry => {
    const addition = remaining.get(entry.slug);
    remaining.delete(entry.slug);
    if (!addition) return entry;
    const { summary, original, cases, examples, gua, guaSymbol } = addition;
    return { ...entry, implemented: true,
      ...(summary !== undefined && { summary }), ...(original && { original }),
      ...(gua !== undefined && { gua }), ...(guaSymbol !== undefined && { guaSymbol }),
      ...(cases && { contributedCases: cases }), ...(examples && { contributedExamples: examples }),
    };
  });
  if (remaining.size) throw new Error('Unknown knowledge entry: ' + remaining.keys().next().value);
  return () => structuredClone(merged);
}

export function createKnowledgeRegistry<B extends BiFaHit>(plugin?: KnowledgePlugin<B>) {
  const keJingCodes = Object.freeze([...keJingRuleDefinitions().map(rule => rule.code), ...plugin?.keJingCodes ?? []]);
  const biFaCodes = Object.freeze([...plugin?.biFaCodes ?? []]);
  const lessons = new Set(keJingCodes);
  const laws = new Set(biFaCodes);
  if (lessons.size !== keJingCodes.length || laws.size !== biFaCodes.length) throw new Error('Duplicate rule registration.');
  return Object.freeze({
    integrated: Boolean(plugin), keJingCodes, biFaCodes,
    presentKeJing: plugin?.presentKeJing,
    presentBiFa: plugin?.presentBiFa,
    keJingCatalog: catalog(keJingCatalog(), plugin?.lessons ?? [], lessons),
    biFaCatalog: catalog(biFaCatalog(), plugin?.laws ?? [], laws),
    evaluate(pan: PanData) {
      const base = evaluateKeJing(pan);
      const extension = plugin?.evaluateKeJing(pan);
      return {
        kejing: { ...base, matches: [...base.matches, ...extension?.matches ?? []],
          notEvaluated: [...base.notEvaluated, ...extension?.notEvaluated ?? []] },
        bifa: plugin ? plugin.evaluateBiFa(pan) : evaluateBiFa(pan),
      };
    },
  });
}
