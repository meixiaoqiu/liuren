import { branches, elements, generals, methods, seasonalPeriod, sexagenaryDayIndex, stems } from '../../../src/core/index.js';
import type { displayPan, displayRules } from './presentation.js';
import { branchElements, mod, stemElements, stemLodgings } from '../../../src/core/correspondences.js';
import { xunHead } from '../../../src/core/pan.js';
import { CalculationEvidence, RuleEvidence, ShehaiTrace } from './evidence.js';
import { roles } from './people-input.js';
import { LessonTrace } from '../../kejing/lesson-trace.js';
import { PanConditions } from '../../kejing/pan-conditions.js';
import { BiFaKnowledgeCard } from '../../bifa/knowledge-card.js';
import { GuaMark } from '../../kejing/knowledge-mark.js';
import { GridTrace } from '../../kejing/grid-trace.js';

const kin = ['子孙', '妻财', '兄弟', '官鬼', '父母'];
const stages = ['初传', '中传', '末传'];
const lessons = ['一课', '二课', '三课', '四课'];
const states = ['旺', '相', '死', '囚', '休'];
// Clockwise ground positions from the frozen page, starting with 子.
const palacePositions = ['4 / 3', '4 / 2', '4 / 1', '3 / 1', '2 / 1', '1 / 1', '1 / 2', '1 / 3', '1 / 4', '2 / 4', '3 / 4', '4 / 4'];
const generalLabel = 'inline-flex h-9 max-w-full items-center justify-center bg-primary/12 px-1 text-sm font-semibold text-primary sm:px-2.5';
const chartCard = 'card bg-base-100 p-5 shadow-xs pan-data-card pan-mobile-edge';
const activeGeneral = 'bg-primary/12 font-semibold text-primary';
const inactiveGeneral = 'bg-base-100 text-base-content/40';
export function PanResult({ pan, rules, integrated = false }: {
  pan: ReturnType<typeof displayPan>; rules: ReturnType<typeof displayRules>; integrated?: boolean;
}) {
  const { matches: visibleMatches, coverageNotices, notEvaluated, bifa } = rules;
  const transmissions = [
    [pan.sanchuan0, pan.sanchuan0tianjiang, pan.xundun0, pan.liuqin0],
    [pan.sanchuan1, pan.sanchuan1tianjiang, pan.xundun1, pan.liuqin1],
    [pan.sanchuan2, pan.sanchuan2tianjiang, pan.xundun2, pan.liuqin2],
  ];
  const relations = [pan.wuxingShengke0, pan.wuxingShengke1, pan.wuxingShengke2, pan.wuxingShengke3];
  const head = xunHead(sexagenaryDayIndex(pan)!);
  const period = seasonalPeriod(pan.calculationTime);
  const querent = pan.context.people.find(person => person.role === 'querent');
  const dun = (branch: number) => stems[mod(branch - head, 12)];
  const riding = (branch: number) => generals[pan.tianjiang[pan.tianpan.indexOf(branch)]];
  return <article className="result">
    <section className={chartCard}>
      <h2 className="sr-only">盘面</h2>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="pillars">{pan.sizhu}</p><p className="muted">{pan.calculationTime} · 北京时间
          {querent && <> · 年命{branches[querent.nianming]} · 行年{stems[querent.xingnian_gan]}{branches[querent.xingnian]}</>}</p></div>
        <div className="pan-block bg-primary/10 px-5 py-3 text-center"><span className="block text-xs tracking-widest">月将</span><strong className="text-2xl text-primary">{branches[pan.yuejiang]}</strong></div>
      </div>
    </section>
    <div className="grid min-w-0 gap-6 xl:grid-cols-2">
      <section className={chartCard}><h2>三传</h2><p className="muted">{methods[pan.jiuzongmen]}</p>
        {transmissions.map(([branch, general, stem, relation], index) => <div key={index} className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-3 py-4 text-center">
          <div><span className="sr-only">{stages[index]}：</span><span className="text-sm font-medium text-base-content/55">{kin[relation + 2]}</span></div>
          <div><span className={generalLabel}>{generals[general]}</span><div className="pan-sign mx-auto mt-3 max-w-48"><small>{stems[stem]}</small><strong>{branches[branch]}</strong><small>{elements[branchElements[branch]]} · {states[mod(branchElements[branch] - period.wang, 5)]}</small></div></div>
        </div>)}
      </section>
      <section className={chartCard}><h2>四课</h2><p className="muted">从右至左为一至四课</p>
        <div className="lesson-columns">{lessons.map((lesson, index) => {
          const [lower, upper] = pan.sike.slice(index * 2, index * 2 + 2);
          const [effect, relation] = relations[index];
          const tone = Math.abs(effect) === 1 ? 'badge-error badge-soft' : Math.abs(effect) === 2 ? 'badge-success badge-soft' : 'badge-ghost';
          const lowerGeneral = riding(index === 0 ? stemLodgings[lower] : lower);
          return <div className="pan-block lesson-column" key={lesson} aria-label={lesson} style={{ gridColumn: 4 - index, gridRow: 1 }}>
            <span className={generalLabel} aria-label={lesson + '天将' + riding(upper)}>{riding(upper)}</span>
            <div className="pan-sign mt-3"><small>{dun(upper)}</small><strong>{branches[upper]}</strong><small>{elements[branchElements[upper]]}</small></div>
            <div className="my-2 flex items-center gap-1">
              <span className="min-w-0 flex-1 border-t border-dashed border-base-300" />
              <span className={`badge ${tone} whitespace-nowrap`}>{effect === 0 ? '不生不克' : relation}</span>
              <span className="min-w-0 flex-1 border-t border-dashed border-base-300" />
            </div>
            <span className={generalLabel} aria-label={lesson + '下层天将' + lowerGeneral}>{lowerGeneral}</span>
            <div className="pan-sign mt-3"><small>{index > 0 && dun(lower)}</small><strong>{index === 0 ? stems[lower] : branches[lower]}</strong><small>{elements[index === 0 ? stemElements[lower] : branchElements[lower]]}</small></div>
          </div>;
        })}</div>
      </section>
    </div>
    <section className="panel" id="pan-people"><h2>年命行年</h2>
      <dl className="facts">
        <div><dt>贵人</dt><dd>{pan.guirenPeriod === 'day' ? '昼贵' : '夜贵'} · {pan.shunni === 1 ? '顺行' : '逆行'}</dd></div>
        <div><dt>月令</dt><dd>{period.name} · {elements[period.wang]}旺 · {elements[period.xiang]}相</dd></div>
        <div><dt>旬空</dt><dd>{branches[mod(head + 10, 12)]}{branches[mod(head + 11, 12)]}</dd></div>
      </dl>
      <div className="scroll"><table><thead><tr><th>人物</th><th>性别</th><th>年命</th><th>行年</th></tr></thead>
        <tbody>{pan.context.people.map((person, index) => <tr key={index}>
          <th scope="row">{person.role === 'querent' ? '占者' : roles[person.role]}</th>
          <td>{person.gender === 'male' ? '男' : '女'}</td><td>{branches[person.nianming]}</td>
          <td>{stems[person.xingnian_gan]}{branches[person.xingnian]}</td>
        </tr>)}</tbody></table></div>
    </section>
    <section className={chartCard}><h2>天地盘</h2>
      <p className="muted">十二宫位 · 天盘在上，地盘在下</p>
      <div className="pan-board">
        <div className="pan-center">
          <span className="text-xs tracking-[0.3em] text-base-content/45">天将</span>
          <strong className={`mt-1 text-xl font-semibold tracking-wider ${pan.shunni === 1 ? 'text-primary' : 'text-secondary'}`}>{pan.shunni === 1 ? '顺行' : '逆行'}</strong>
          <span className="mt-2 text-xs tracking-wider text-base-content/45">{period.name}</span>
          <span className="mt-1 text-sm font-medium text-base-content/70">{elements[period.wang]}旺 · {elements[period.xiang]}相</span>
        </div>
        {pan.tianpan.map((branch, ground) => <div className="pan-palace" key={ground} style={{ gridArea: palacePositions[ground] }}>
          <span className="pan-ground" aria-label={'地盘' + branches[ground]}>{branches[ground]}</span>
          <div className="relative z-10 mb-1 flex w-full flex-col">
            <span className={`flex h-8 items-center justify-center text-sm sm:h-9 ${pan.shunni === 1 ? activeGeneral : inactiveGeneral}`} aria-label={'顺布' + generals[pan.tianjiangShun[ground]]}>{generals[pan.tianjiangShun[ground]]}</span>
            <span className={`flex h-8 items-center justify-center text-sm sm:h-9 ${pan.shunni === -1 ? activeGeneral : inactiveGeneral}`} aria-label={'逆布' + generals[pan.tianjiangNi[ground]]}>{generals[pan.tianjiangNi[ground]]}</span>
          </div>
          <div className="pan-sign relative"><small>{dun(branch)}</small><strong>{branches[branch]}</strong><small>{elements[branchElements[branch]]}</small></div>
        </div>)}
      </div>
      <details><summary>查看顺逆布将对照</summary>
        <div className="scroll"><table><thead><tr><th>地盘</th><th>天盘</th><th>顺布</th><th>逆布</th></tr></thead>
          <tbody>{pan.tianpan.map((branch, ground) => <tr key={ground}>
            <th scope="row">{branches[ground]}</th><td>{branches[branch]}</td>
            <td>{generals[pan.tianjiangShun[ground]]}</td><td>{generals[pan.tianjiangNi[ground]]}</td>
          </tr>)}</tbody></table></div>
      </details>
    </section>
    <section className={chartCard} id="kejing-results"><h2>解盘信息</h2><p className="text-sm text-base-content/55">课经命中 · 课体名称与取用说明</p>
      {!visibleMatches.length && <p>本盘没有命中已实现的课经规则。</p>}
      {(integrated ? visibleMatches : [...visibleMatches].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))).map((match, index) => <section className="chart-rule" key={index}>
        <div className="flow-root">
          {match.guaSymbol && <div className="float-right ml-4 mb-2"><GuaMark gua={match.gua} symbol={match.guaSymbol} /></div>}
          <div className="flex items-start gap-3">
            <div className="flex h-9 shrink-0 items-stretch">
              {match.marker && <span className="grid size-9 place-items-center bg-neutral text-sm font-semibold text-neutral-content">{match.marker}</span>}
              {match.gua && <span className="flex items-center bg-primary/12 px-2.5 text-sm font-semibold text-primary">{match.gua}卦</span>}
            </div>
            <div className="min-w-0"><span className="text-xs text-base-content/45">{match.group}</span>
              <h3 className="text-lg font-semibold">{match.name}</h3></div>
          </div>
          <p className="mt-2 leading-7 text-base-content/70">{match.description}</p>
          {match.xiang && <p className="mt-2 italic leading-7 text-base-content/55">{match.xiang}</p>}
        </div>
        {(match.trace || match.gridDetail || match.details.length > 0 || Object.keys(match.evidence).length > 0) && <details className="chart-rule-evidence">
          <summary>查看判断过程与依据</summary>
        <RuleEvidence evidence={match.evidence} />
        {match.trace && (match.trace.view === 'lesson-conditions' && match.trace.sharedTemplate
          ? <LessonTrace trace={match.trace} />
          : <>
          <PanConditions name={match.name} trace={match.trace} />
          <div className="px-2 sm:px-0">
            <LessonTrace trace={match.trace} hideConditions />
          </div>
        </>)}
        {match.details.map((detail, i) => <p key={i}>{detail}</p>)}
        {match.gridDetail && <GridTrace title={`${match.name}依据`} detail={match.gridDetail} />}
        {'candidates' in match.evidence && <a href="#shehai-evidence">查看涉害裁决</a>}
        </details>}
        {match.href && <div className="mt-4 flex justify-end"><a className="btn btn-ghost btn-sm" href={match.href}>查看{match.name}详解 <span aria-hidden="true">→</span></a></div>}
      </section>)}
      {coverageNotices.map(notice => <p key={notice} className="muted">{notice}</p>)}
      {notEvaluated.map((rule, index) => <p key={index}>{rule.name} · {rule.notice}</p>)}
      {pan.shehaiTrace && <ShehaiTrace trace={pan.shehaiTrace} />}
    </section>
    <CalculationEvidence pan={pan} />
    <section className="panel"><h2>毕法</h2>
      {bifa.length === 0 && <p>{integrated ? '本盘没有命中已实现的毕法规则。' : '当前公开版尚无可自动判定的毕法规则。'}</p>}
      {bifa.map((hit, index) => <section className="inset" key={index}>
        {hit.card ? <BiFaKnowledgeCard title={hit.name} card={hit.card} href={hit.href} /> : <>
          <h3>{hit.name}</h3>
          {hit.details.map((detail, i) => <p key={i}>{detail}</p>)}
          {hit.pending && <p>人物资料不足，部分条件尚待评估。</p>}
        </>}
      </section>)}
      <a href="/bifa">浏览毕法目录</a>
    </section>
  </article>;
}
