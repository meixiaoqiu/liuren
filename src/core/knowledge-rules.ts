import { PanFacts, type PanData } from './pan-facts.js';
import { keJingRuleDefinitions } from './knowledge.js';

const registry = keJingRuleDefinitions();
const laterMethods: Readonly<Record<string, string>> = {
  'sanchuan.chong': 'chong',
  'sanchuan.tianpan_shunchuan': 'tianpan_shunchuan',
  'sanchuan.hushi': 'hushi_sanchuan',
  'sanchuan.dongshe_yanmu': 'dongshe_yanmu_sanchuan',
  'sanchuan.gan_shangshen': 'gan_shangshen',
};
const combinedMethods: Readonly<Record<string, readonly string[]>> = {
  'selection.zhiyi': ['biyong', 'zhiyi'],
  'selection.shehai': ['shehai', 'shehai_jianji', 'shehai_chawei', 'shehai_zhuixia'],
  'selection.yaoke': ['haoshi', 'tanshe'],
  'selection.maoxing': ['hushi', 'dongshe_yanmu'],
};
const fullPlateCoverage = ['plate_pattern', 'initial_transmission', 'middle_transmission', 'final_transmission'];
type Evidence = Record<string, unknown> | unknown[];

function evidenceFor(code: string, facts: PanFacts): Evidence | null {
  if (code.startsWith('plate.')) {
    const pattern = code.slice('plate.'.length);
    return facts.hasPlatePattern(pattern) ? { plate_pattern: pattern } : null;
  }
  if (code.startsWith('lesson.')) {
    const pattern = code.slice('lesson.'.length);
    return facts.hasLessonPattern(pattern) ? { lesson_pattern: pattern } : null;
  }
  if (code.startsWith('sanchuan.')) {
    const method = laterMethods[code];
    return facts.sanchuanMethod('middle') === method && facts.sanchuanMethod('final') === method
      ? { middle_method: method, final_method: method } : null;
  }

  const initial = facts.chuchuanMethod();
  if (code.startsWith('selection.')) {
    if (initial === null) return null;
    const methods = combinedMethods[code];
    if (methods) {
      return !facts.hasPlatePattern('fanyin') && methods.includes(initial)
        ? { ...facts.chuchuanEvidence(), method: initial } : null;
    }
    if (initial !== code.slice('selection.'.length)) return null;
    if (initial !== 'bazhuan' && initial !== 'biezhe' && facts.hasPlatePattern('fanyin')) return null;
    return facts.chuchuanEvidence();
  }

  if (code === 'structure.jinglan') {
    return initial === 'fanyin_wuqin' && facts.sanchuanMethod('middle') === initial && facts.sanchuanMethod('final') === initial
      ? { initial_method: initial, middle_method: initial, final_method: initial } : null;
  }
  if (initial !== 'bazhuan') return null;
  if (code === 'structure.duzu') {
    const first = facts.get('sanchuan0');
    return Number.isInteger(first) && first === facts.get('sanchuan1') && first === facts.get('sanchuan2')
      ? { transmission: first } : null;
  }
  if (code === 'structure.weibu_buxiu') {
    const matched_generals = [0, 1, 2].flatMap(transmission => {
      const general = facts.get('sanchuan' + transmission + 'tianjiang');
      const name = general === 3 ? '六合' : general === 9 ? '玄武' : general === 11 ? '天后' : null;
      return name === null ? [] : [{ transmission, general, name }];
    });
    return matched_generals.length ? { matched_generals } : null;
  }
  return null;
}

export function evaluateKeJing(pan: PanData) {
  const facts = new PanFacts(pan);
  const matches = registry.flatMap(({ definition: _definition, ...rule }) => {
    const evidence = evidenceFor(rule.code, facts);
    if (evidence === null) return [];
    const fullFanyin = rule.code === 'plate.fanyin'
      && (facts.hasLessonPattern('fanyin_wuyi') || facts.chuchuanMethod() === 'fanyin_wuqin');
    const coverageAreas = fullFanyin ? fullPlateCoverage : rule.coverageAreas;
    return [{ ...rule, evidence: structuredClone(evidence), coverageAreas: [...coverageAreas], isPrimary: rule.marker === '经' }];
  });
  const covered = new Set(matches.flatMap(rule => rule.coverageAreas));
  const coverageNotices = [
    ['initial_transmission', '初传取法'], ['middle_transmission', '中传取法'], ['final_transmission', '末传取法'],
  ].filter(([stage]) => !covered.has(stage)).map(([, label]) => label + '规则尚未覆盖。');
  // No Public rule implements the contextual or conditional evaluation interfaces.
  const notEvaluated: { code: string; name: string; notice: string }[] = [];
  return { matches, coverageNotices, notEvaluated };
}

/** Frozen Public BiFa registry has no concrete rules without extensions. */
export function evaluateBiFa(_pan: PanData): [] {
  return [];
}
