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
  </details>;
}

export function ShehaiTrace({ trace }: { trace: NonNullable<Pan['shehaiTrace']> }) {
  const selectedBranch = branches[trace.decision.selected_branch];
  return <section id="shehai-evidence" className="pan-block overflow-hidden bg-base-200/45" aria-labelledby="shehai-process-heading">
    <div className="flex items-start gap-3 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-sm font-semibold text-primary-content shadow-sm">涉</span>
      <div><h2 id="shehai-process-heading" className="text-lg font-semibold">涉害过程</h2>
        <p className="mt-1 text-sm text-base-content/55">逐课比较涉历归本途中所遇克贼</p></div>
    </div>
    <div className="space-y-5 px-4 pb-4 sm:px-6 sm:pb-6">
      <div className="pan-block flex flex-wrap items-center gap-2 bg-base-100/70 px-4 py-3 text-sm text-base-content/65">
        <span>本课按</span><span className="badge badge-warning badge-soft">{trace.relation}</span><span>方向计算涉害深浅。</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">{trace.candidates.map(candidate => {
        const selected = candidate.lesson_index === trace.decision.selected_lesson_index;
        const lower = candidate.lower_type === 'stem' ? `${stems[candidate.lower]}（寄${branches[candidate.lower_ground]}宫）` : branches[candidate.lower];
        return <article className="pan-block relative bg-base-100 p-5 shadow-sm sm:p-6" key={candidate.lesson_index}>
          {selected && <span className="absolute inset-y-5 left-0 w-1 rounded-r-full bg-primary" aria-hidden="true" />}
          <div className="flex items-start justify-between gap-3">
            <div><h3 className="font-semibold">第{candidate.lesson}课候选</h3><p className="mt-1 text-sm text-base-content/60">下神 {lower} · 上神 {branches[candidate.upper]}</p></div>
            <div className="flex shrink-0 items-center gap-2">{selected && <span className="badge badge-primary badge-soft">取用</span>}
              <span className="badge badge-neutral badge-soft">{candidate.depth}重</span></div>
          </div>
          <div className="mt-5 pt-4"><p className="text-xs font-medium tracking-wide text-base-content/45">涉历路径</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">{candidate.path.flatMap((branch, index) => [
              ...(index ? [<span className="text-base-content/30" key={`arrow-${index}`}>→</span>] : []),
              <span className="grid size-8 place-items-center rounded-full bg-base-200 text-sm font-medium" key={`path-${index}`}>{branches[branch]}</span>,
            ])}</div>
          </div>
          <div className="mt-5 pt-4"><p className="text-xs font-medium tracking-wide text-base-content/45">克贼明细</p>
            {!candidate.encounters.length ? <p className="mt-2 text-sm text-base-content/55">途中未遇克贼。</p> :
              <ol className="mt-3 space-y-2.5">{candidate.encounters.map((encounter, index) => <li className="pan-block flex items-start gap-3 bg-base-200/65 px-4 py-3 text-sm leading-6" key={index}>
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-base-100 text-xs font-medium text-base-content/50 shadow-xs">{index + 1}</span>
                <span>地盘{branches[encounter.ground]}位：{(encounter.source_kind === 'stem' ? stems : branches)[encounter.source]}{encounter.relation}{(encounter.target_kind === 'stem' ? stems : branches)[encounter.target]}</span>
              </li>)}</ol>}
          </div>
        </article>;
      })}</div>
      <div className="pan-block flex items-start gap-4 bg-primary px-5 py-5 text-primary-content shadow-sm sm:px-6">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-content/15 text-lg font-semibold">{selectedBranch}</span>
        <div><p className="text-xs font-medium tracking-wider text-primary-content/65">最终取用</p>
          <p className="mt-1.5 leading-7">{trace.decision.rule}，取 <strong className="font-semibold">{selectedBranch}</strong> 为初传。</p></div>
      </div>
    </div>
  </section>;
}
