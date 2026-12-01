import { branches, stems, type Pan } from '../../../src/core/index.js';

const methodNames: Record<string, string> = {
  yuanshou: '元首', chongshen: '重审', biyong: '比用', zhiyi: '知一',
  shehai: '涉害', shehai_jianji: '涉害见机', shehai_chawei: '涉害察微', shehai_zhuixia: '涉害缀瑕',
  haoshi: '遥克蒿矢', tanshe: '遥克弹射', hushi: '昴星虎视', dongshe_yanmu: '昴星冬蛇掩目',
  biezhe: '别责', bazhuan: '八专', fanyin_wuqin: '返吟无亲',
  chong: '冲神递取', tianpan_shunchuan: '天盘顺传', hushi_sanchuan: '虎视中末传',
  dongshe_yanmu_sanchuan: '冬蛇掩目中末传', gan_shangshen: '归干上神',
  fuyin_overcome: '伏吟有克', fuyin_stem_upper: '伏吟取干上神', fuyin_branch_upper: '伏吟取支上神',
  fuyin_stem_upper_self_punishment: '伏吟干上神自刑', fuyin_branch_upper_self_punishment: '伏吟支上神自刑',
  fuyin_duzhuan_sequence: '伏吟杜传', fuyin_punishment_sequence: '伏吟刑冲递取',
};
const sources: Record<string, string> = {
  ground_you_upper: '地盘酉位上神', heaven_you_lower: '天盘酉位下神',
  stem_upper: '干上神', branch_upper: '支上神', initial_transmission: '初传', middle_transmission: '中传',
};
const patterns: Record<string, string> = {
  fuyin: '伏吟', fanyin: '返吟', fanyin_wuyi: '返吟无依', fuyin_buyu: '不虞',
  fuyin_ziren: '自任', fuyin_zixin: '自信', fuyin_duzhuan: '杜传',
};
const lessonName = (index: number) => ['一课', '二课', '三课', '四课'][(index - 1) / 2];
const lookup = (dictionary: Record<string, string>, value: unknown) =>
  typeof value === 'string' && Object.hasOwn(dictionary, value) ? dictionary[value] : undefined;

export function RuleEvidence({ evidence }: { evidence: Record<string, unknown> | unknown[] }) {
  if (Array.isArray(evidence)) return null;
  const entries = [
    ['盘式', lookup(patterns, evidence.plate_pattern)], ['课体', lookup(patterns, evidence.lesson_pattern)],
    ['取法', lookup(methodNames, evidence.method)], ['取用位置', lookup(sources, evidence.source)],
    ['初传', lookup(methodNames, evidence.initial_method)], ['中传', lookup(methodNames, evidence.middle_method)],
    ['末传', lookup(methodNames, evidence.final_method)],
    ['阴阳', evidence.day_polarity === 'yang' ? '阳日' : evidence.day_polarity === 'yin' ? '阴日' : undefined],
    ['候选', Array.isArray(evidence.candidate_lesson_indexes) ? evidence.candidate_lesson_indexes.map(lessonName).join('、') : undefined],
    ['取用课', typeof evidence.selected_lesson_index === 'number' ? lessonName(evidence.selected_lesson_index) :
      typeof evidence.lesson_index === 'number' ? lessonName(evidence.lesson_index) : undefined],
    ['所取支神', typeof evidence.selected_branch === 'number' ? branches[evidence.selected_branch] : undefined],
    ['三传同神', typeof evidence.transmission === 'number' ? branches[evidence.transmission] : undefined],
    ['所乘天将', Array.isArray(evidence.matched_generals) ? evidence.matched_generals.map(item => {
      const slot = ['初传', '中传', '末传'][item.transmission];
      return slot + item.name;
    }).join('、') : undefined],
  ].filter(([, value]) => value);
  return entries.length ? <dl className="facts">{entries.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl> : null;
}

export function CalculationEvidence({ pan }: { pan: Pan }) {
  const trace = pan.calculationTrace;
  const stages = [
    ['初传', trace.initial_transmission], ['中传', trace.middle_transmission], ['末传', trace.final_transmission],
  ] as const;
  return <details className="panel" id="calculation-evidence"><summary>三传取法与裁决证据</summary>
    <dl className="facts">{stages.map(([name, step]) => <div key={name}><dt>{name}</dt>
      <dd>{lookup(methodNames, step.method) ?? '未记录'}{'source' in step && lookup(sources, step.source) ? ' · ' + lookup(sources, step.source) : ''}</dd>
    </div>)}</dl>
    {pan.shehaiTrace && <section id="shehai-evidence">
      <h3>涉害过程</h3>
      <p>{pan.shehaiTrace.relation}。{pan.shehaiTrace.decision.rule}。取{lessonName(pan.shehaiTrace.decision.selected_lesson_index)}{branches[pan.shehaiTrace.decision.selected_branch]}。</p>
      {pan.shehaiTrace.candidates.map(candidate => <div className="inset" key={candidate.lesson}>
        <h4>{lessonName(candidate.lesson_index)} · {branches[candidate.upper]} · 涉害{candidate.depth}重</h4>
        <p>从{branches[candidate.path[0]]}起，盘经{candidate.path.map(branch => branches[branch]).join('、')}。</p>
        {candidate.encounters.length > 0 && <ul>{candidate.encounters.map((encounter, index) => <li key={index}>
          {branches[encounter.ground]}宫：{(encounter.source_kind === 'stem' ? stems : branches)[encounter.source]}
          {encounter.relation}{(encounter.target_kind === 'stem' ? stems : branches)[encounter.target]}
        </li>)}</ul>}
      </div>)}
    </section>}
  </details>;
}
