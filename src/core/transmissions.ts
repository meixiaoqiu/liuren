import { clashOf } from './branch-relations.js';
import { branchElements, mod, punishments, stemElements, stemLodgings } from './correspondences.js';

type Direction = '贼' | '克';
type Encounter = {
  source_kind: 'stem' | 'branch'; source: number; ground: number;
  relation: Direction; target_kind: 'stem' | 'branch'; target: number;
};
type Candidate = {
  lesson: number; lesson_index: number; upper: number; lower_type: 'stem' | 'branch';
  lower: number; lower_ground: number; path: number[]; encounters: Encounter[]; depth: number;
};
type ShehaiTrace = {
  relation: '下贼上' | '上克下'; candidates: Candidate[];
  decision: { rule: string; tied: boolean; selected_lesson_index: number; selected_branch: number };
};
type Evidence = [] | ShehaiTrace | Record<string, string | number | number[]>;
type Initial = { recorded: boolean; method: string | null; evidence: Evidence };
type Later = { recorded: boolean; method: string | null; source: string | null };

function clash(branch: number) {
  const opposite = clashOf(branch);
  if (opposite === null) throw new RangeError('无法取得地支的冲支。');
  return opposite;
}
const controls = (source: number, target: number) => mod(source + 2, 5) === target;
const selfPunishes = (branch: number) => [4, 6, 9, 11].includes(branch);
const later = (method: string, source: string): Later => ({ recorded: true, method, source });

function shehai(
  indexes: number[], lessons: number[], heaven: number[], lowerOvercomes: boolean,
  otherOvercomes: boolean, yang: boolean,
) {
  const candidates = indexes.map((index): Candidate => {
    const upper = lessons[index];
    const lower = lessons[index - 1];
    const lowerGround = index === 1 ? stemLodgings[lower] : lower;
    const begin = heaven.indexOf(upper);
    const path = Array.from({ length: mod(upper - begin, 12) + 1 }, (_, step) => mod(begin + step, 12));
    const encounters: Encounter[] = [];
    for (const ground of path) {
      if (lowerOvercomes && controls(branchElements[ground], branchElements[upper])) {
        encounters.push({ source_kind: 'branch', source: ground, ground, relation: '贼', target_kind: 'branch', target: upper });
      } else if (otherOvercomes && controls(branchElements[upper], branchElements[ground])) {
        encounters.push({ source_kind: 'branch', source: upper, ground, relation: '克', target_kind: 'branch', target: ground });
      }
      stemLodgings.forEach((lodging, stem) => {
        if (lodging !== ground) return;
        if (lowerOvercomes && controls(stemElements[stem], branchElements[upper])) {
          encounters.push({ source_kind: 'stem', source: stem, ground, relation: '贼', target_kind: 'branch', target: upper });
        } else if (otherOvercomes && controls(branchElements[upper], stemElements[stem])) {
          encounters.push({ source_kind: 'branch', source: upper, ground, relation: '克', target_kind: 'stem', target: stem });
        }
      });
    }
    return {
      lesson: (index + 1) / 2, lesson_index: index, upper, lower_type: index === 1 ? 'stem' : 'branch',
      lower, lower_ground: lowerGround, path, encounters, depth: encounters.length,
    };
  });
  const deepest = candidates.reduce((best, next) => next.depth > best.depth ? next : best);
  let lesson = deepest.lesson_index;
  let code = 5;
  let method = 'shehai';
  let rule = '取涉害较深者';
  const tied = candidates.length > 1 && candidates.every(candidate => candidate.depth === deepest.depth);
  if (tied) {
    const meng = candidates.filter(candidate => [2, 5, 8, 11].includes(candidate.lower_ground));
    const zhong = candidates.filter(candidate => [0, 3, 6, 9].includes(candidate.lower_ground));
    if (meng.length && meng.length < candidates.length) {
      lesson = meng[0].lesson_index;
      [code, method, rule] = [6, 'shehai_jianji', '涉害相等，取四孟'];
    } else if (zhong.length && zhong.length < candidates.length) {
      lesson = zhong[0].lesson_index;
      [code, method, rule] = [7, 'shehai_chawei', '涉害相等，取四仲'];
    } else {
      lesson = yang ? 1 : 5;
      [code, method, rule] = [8, 'shehai_zhuixia', '涉害相等且孟仲季复等，依日干阴阳取用'];
    }
  }
  const trace: ShehaiTrace = {
    relation: lowerOvercomes ? '下贼上' : '上克下',
    candidates,
    decision: { rule, tied, selected_lesson_index: lesson, selected_branch: lessons[lesson] },
  };
  return { code, method, trace };
}

export function resolveTransmissions(
  heaven: number[], lessons: number[], uniqueLessons: number[], upperControls: number[], lowerControls: number[],
  dayStem: number, dayBranch: number,
) {
  const yang = dayStem % 2 === 0;
  const polarity = yang ? 'yang' : 'yin';
  const pointer = heaven[0];
  let code = 0;
  let first = 0;
  let middle = 0;
  let last = 0;
  let initial: Initial = { recorded: false, method: null, evidence: [] };
  let second: Later = { recorded: false, method: null, source: null };
  let third: Later = { recorded: false, method: null, source: null };
  let shehaiTrace: ShehaiTrace | null = null;
  const patterns: string[] = [];
  const pick = (method: string, evidence: Evidence = []) => { initial = { recorded: true, method, evidence }; };
  const chain = () => {
    middle = heaven[first];
    last = heaven[middle];
    second = later('tianpan_shunchuan', 'initial_transmission');
    third = later('tianpan_shunchuan', 'middle_transmission');
  };
  const candidates = lowerControls.length ? lowerControls : upperControls;
  if (candidates.length === 1) {
    code = lowerControls.length ? 2 : 1;
    first = lessons[candidates[0]];
    pick(code === 2 ? 'chongshen' : 'yuanshou', { lesson_index: candidates[0] });
  } else if (candidates.length > 1) {
    code = lowerControls.length ? 3 : 4;
    const same = candidates.filter(index => lessons[index] % 2 === dayStem % 2);
    if (same.length === 1 || (same.length > 1 && lessons[same[0]] === lessons[same[1]])) {
      first = lessons[same[0]];
      pick(code === 3 ? 'biyong' : 'zhiyi', { candidate_lesson_indexes: candidates, selected_lesson_index: same[0] });
    } else {
      const result = shehai(same.length ? same : candidates, lessons, heaven, lowerControls.length > 1, upperControls.length > 1, yang);
      code = result.code;
      shehaiTrace = result.trace;
      first = shehaiTrace.decision.selected_branch;
      pick(result.method, structuredClone(shehaiTrace));
    }
  }
  middle = heaven[first];
  last = heaven[middle];
  if (initial.recorded) chain();

  if (pointer === 6 && !([3, 5].includes(dayStem) && dayBranch === 7)) {
    code = 20;
    patterns.push('fanyin_wuyi');
    middle = clash(first);
    last = clash(middle);
    second = later('chong', 'initial_transmission');
    third = later('chong', 'middle_transmission');
    if ((dayStem === 7 && dayBranch === 7) || ([3, 5, 7].includes(dayStem) && dayBranch === 1)) {
      code = 21;
      patterns[0] = 'fanyin_wuqin';
      [first, middle, last] = [dayBranch === 1 ? 11 : 5, lessons[5], lessons[1]];
      pick('fanyin_wuqin');
      second = later('fanyin_wuqin', 'branch_upper');
      third = later('fanyin_wuqin', 'stem_upper');
    }
  } else {
    if (candidates.length === 0 && (lessons[1] !== lessons[5] || lessons[3] !== lessons[7])) {
      const above = uniqueLessons.filter(index => controls(branchElements[lessons[index]], stemElements[dayStem]));
      const below = uniqueLessons.filter(index => controls(stemElements[dayStem], branchElements[lessons[index]]));
      const remote = above.length ? above : below;
      if (remote.length) {
        code = above.length ? 9 : 10;
        const selected = remote.length === 1 ? remote[0] : remote.find(index => lessons[index] % 2 === dayStem % 2);
        if (selected !== undefined) first = lessons[selected];
        pick(code === 9 ? 'haoshi' : 'tanshe', { candidate_lesson_indexes: remote, selected_branch: first });
        chain();
      } else if (lessons[1] !== lessons[7] && lessons[3] !== lessons[5]) {
        code = yang ? 11 : 12;
        [first, middle, last] = yang ? [heaven[9], lessons[5], lessons[1]] : [heaven.indexOf(9), lessons[1], lessons[5]];
        pick(yang ? 'hushi' : 'dongshe_yanmu', { source: yang ? 'ground_you_upper' : 'heaven_you_lower' });
        const method = yang ? 'hushi_sanchuan' : 'dongshe_yanmu_sanchuan';
        second = later(method, yang ? 'branch_upper' : 'stem_upper');
        third = later(method, yang ? 'stem_upper' : 'branch_upper');
      } else {
        code = 13;
        first = yang ? heaven[stemLodgings[mod(dayStem + 5, 10)]] : mod(dayBranch + 4, 12);
        middle = last = lessons[1];
        pick('biezhe', { day_polarity: polarity });
        second = later('gan_shangshen', 'stem_upper');
        third = later('gan_shangshen', 'stem_upper');
      }
    } else if (candidates.length === 0 && pointer !== 0) {
      first = yang ? mod(lessons[1] + 2, 12) : mod(lessons[7] - 2, 12);
      middle = last = lessons[1];
      code = first === middle ? 15 : 14;
      pick('bazhuan', { day_polarity: polarity });
      second = later('gan_shangshen', 'stem_upper');
      third = later('gan_shangshen', 'stem_upper');
    }
    if (pointer === 0) {
      code = 16;
      if (candidates.length) first = lessons[candidates[0]];
      middle = punishments[first];
      last = punishments[middle];
      if (selfPunishes(first)) {
        middle = lessons[5];
        last = selfPunishes(middle) ? clash(middle) : punishments[middle];
      }
      if (candidates.length === 0) {
        first = yang ? lessons[1] : lessons[5];
        code = yang ? 17 : 18;
        if (selfPunishes(first)) {
          code = 19;
          middle = yang ? lessons[5] : lessons[1];
        } else {
          middle = punishments[first];
        }
        last = (first === 3 && middle === 0) || selfPunishes(middle) ? clash(middle) : punishments[middle];
      }
      const pattern = ['fuyin_buyu', 'fuyin_ziren', 'fuyin_zixin', 'fuyin_duzhuan'][code - 16];
      const method = ['fuyin_overcome', 'fuyin_stem_upper', 'fuyin_branch_upper',
        yang ? 'fuyin_stem_upper_self_punishment' : 'fuyin_branch_upper_self_punishment'][code - 16];
      patterns.push(pattern);
      pick(method, { lesson_pattern: pattern });
      const sequence = code === 19 ? 'fuyin_duzhuan_sequence' : 'fuyin_punishment_sequence';
      second = later(sequence, 'initial_transmission');
      third = later(sequence, 'middle_transmission');
    }
  }

  return {
    sanchuan0: first, sanchuan1: middle, sanchuan2: last, jiuzongmen: code, shehaiTrace,
    calculationTrace: {
      plate_patterns: pointer === 0 ? ['fuyin'] : pointer === 6 ? ['fanyin'] : [],
      lesson_patterns: patterns, initial_transmission: initial, middle_transmission: second, final_transmission: third,
    },
  };
}
