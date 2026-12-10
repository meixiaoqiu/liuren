import { biFaCatalog, keJingCatalog, keJingRuleDefinitions } from './knowledge.js';
import { evaluateKeJing, evaluateBiFa } from './knowledge-rules.js';
import type { PanData } from './pan-facts.js';

type DefaultEvaluation = ReturnType<typeof evaluateKeJing>;
type KeJingMatch = Omit<DefaultEvaluation['matches'][number], 'gua' | 'guaSymbol' | 'xiang'> & {
  gua: string | null; guaSymbol: string | null; xiang: string | null;
};
type KeJingEvaluation = Omit<DefaultEvaluation, 'matches'> & { matches: KeJingMatch[] };
export type BiFaHit = { code: string; name: string; evidence?: unknown; pending_routes: readonly string[] };
export type BiFaCard = {
  summary: string;
  status?: { label: string; tone: 'success' | 'warning' };
  conditions: { title: string; description: string; status?: { label: string; tone: 'success' | 'warning' | 'neutral' }; detail?: string }[];
  sections: { title: string; content: string }[];
};
export type KnowledgeDefinition = {
  description: string;
  xiang: string;
  foundations: { title: string; description: string }[];
  judgments: { label: string; description: string; effect: string | null }[];
  sections: { title: string; content: string }[];
};
type ConditionEvidence = {
  foundations: { title: string; description: string; current?: string; matched?: boolean }[];
  judgments: { effect: 'increase' | 'reduce' | 'resolve' | 'neutral' | null; label: string; evidence: string; description?: string; matched?: boolean }[];
};
export type KnowledgeTrace = ({
  view: 'fugui';
  base: string;
  current: string;
  initial: string;
  strength: string;
  initialElement: string;
  ground: string;
  groundElement: string;
  direction: string;
  targets: string[];
  modifiers: { effect: '增强' | '减损' | '例外'; label: string; evidence: string }[];
} | ({
  view: 'lesson-conditions';
  title: string;
  sharedTemplate?: true;
  uncovered?: { title: string; format: 'details' | 'section'; compact?: boolean; items: string[] };
  imagery?: {
    title: '物类取象' | '杂状取象';
    rows: { title: string; description: string; wide?: boolean; emphasis?: boolean }[];
    note: string;
  };
} & ConditionEvidence) | {
  view: 'longzhan';
  day: string;
  initial: string;
  movingYear: string;
  branch: string;
  judgments: { title: string; detail: string }[];
  uncovered: string[];
} | {
  view: 'hemei';
  dayLodging: string;
  dayBranch: string;
  dayUpper: string;
  branchUpper: string;
  transmissions: string[];
  cross: boolean;
  same: boolean;
  threeHarmony: boolean;
  matchedTransmission?: string;
  uncovered: string[];
} | {
  view: 'paired-transmissions';
  title: string;
  intro?: string;
  result?: string;
  timing?: string;
  ariaLabel?: string;
  cards: { title: string; description: string; emphasis?: string; afterEmphasis?: string; entered?: boolean;
    badges?: { text: string; tone: 'success' | 'warning' }[];
    additional?: { text: string; emphasis?: string; end?: string }[];
  }[];
  uncovered?: string[];
  conclusion: string;
} | {
  view: 'yixun';
  stem: string;
  lodging: string;
  tail: string;
  dayBranch: string;
  head: string;
} | {
  view: 'jiuchou';
  day: string;
  ground: string;
  dayBranch: string;
  fourZhong: boolean;
  chouInitial: boolean;
  strict: boolean;
  uncovered: string[];
} | {
  view: 'siqi';
  initial: string;
  upperBranches: string[];
  routes: { lesson: number; polarity: string }[];
  ground: string;
  judgments: { label: string; evidence: string }[];
  uncovered: string[];
} | {
  view: 'yangjiu';
  groups: { title: string; routes: { label: string; matched: boolean; details: string[] }[] }[];
  uncovered: string[];
} | {
  view: 'zaie';
  month: string;
  year: string;
  initial: string;
  signs: { title: string; branch: string; matched: boolean }[];
  uncovered: string[];
} | {
  view: 'lide';
  positions: { title: string; upper: string; general: string; side: string }[];
  pattern: string;
  note?: string;
} | {
  view: 'xuangai';
  conditions: { label: string; evidence: string }[];
  observations: { label: string; evidence: string }[];
  uncovered: string[];
} | {
  view: 'zhanguan';
  stem: string;
  lodging: string;
  day: string;
  stemUpper: string;
  dayUpper: string;
  initial: string;
  initialTitle: string;
  addition: string;
  isLeader: boolean;
  isAdded: boolean;
  uncovered: string[];
} | {
  view: 'context-formation';
  title: string;
  heading: string;
  intro: string;
  verdict: string;
  cards: { title: string; text: string; strong?: string; end?: string; second?: { text: string; strong?: string; end?: string } }[];
  conclusion: { title: string; text: string };
  uncovered: string[];
} | {
  view: 'guimu';
  cards: { title: string; matched: boolean; description: string }[];
  routes: string[];
  judgments: { label: string; evidence: string }[];
  uncovered: string[];
}) & { summary?: ConditionEvidence };
type Entry = ReturnType<typeof keJingCatalog>[number] | ReturnType<typeof biFaCatalog>[number];
export type PublicKnowledgeCase = {
  label: string; source?: string; reason?: string; detail?: string;
  datetime?: string; birth?: string; gender?: string; case_id?: string; status?: string;
  source_type?: 'daquan' | 'other' | 'generated';
  replay_key?: string;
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
  presentGrid?(hit: KeJingMatch): string | undefined;
  gridDefinitions?(lessonCode: string): { name: string; description: string }[];
  traceKeJing?(hit: KeJingMatch): KnowledgeTrace | undefined;
  keJingTraceCodes?: readonly string[];
  presentBiFa?(hit: BiFaHit): string[];
  cardBiFa?(hit: BiFaHit): BiFaCard | undefined;
  definitions?: Record<'kejing' | 'bifa', Readonly<Record<string, KnowledgeDefinition>>>;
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
    presentGrid: plugin?.presentGrid,
    gridDefinitions: (lessonCode: string) => plugin?.gridDefinitions?.(lessonCode) ?? [],
    traceKeJing: plugin?.traceKeJing,
    keJingTraceCodes: Object.freeze([...plugin?.keJingTraceCodes ?? []]),
    presentBiFa: plugin?.presentBiFa,
    cardBiFa: plugin?.cardBiFa,
    definitionFor: (family: 'kejing' | 'bifa', code: string) => {
      const definitions = plugin?.definitions?.[family];
      const definition = definitions && Object.hasOwn(definitions, code) ? definitions[code] : undefined;
      return definition && structuredClone(definition);
    },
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
