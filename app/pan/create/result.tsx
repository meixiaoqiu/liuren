import { branches, elements, generals, methods, seasonalPeriod, sexagenaryDayIndex, stems } from '../../../src/core/index.js';
import type { displayPan, displayRules } from './presentation.js';
import { branchElements, mod, stemElements, stemLodgings } from '../../../src/core/correspondences.js';
import { xunHead } from '../../../src/core/pan.js';
import { CalculationEvidence, RuleEvidence } from './evidence.js';
import { roles } from './people-input.js';

const kin = ['子孙', '妻财', '兄弟', '官鬼', '父母'];
const stages = ['初传', '中传', '末传'];
const lessons = ['一课', '二课', '三课', '四课'];
const states = ['旺', '相', '死', '囚', '休'];
// Clockwise ground positions from the frozen page, starting with 子.
const palacePositions = ['4 / 3', '4 / 2', '4 / 1', '3 / 1', '2 / 1', '1 / 1', '1 / 2', '1 / 3', '1 / 4', '2 / 4', '3 / 4', '4 / 4'];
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
    <section className="panel">
      <h2 className="sr-only">盘面</h2>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="pillars">{pan.sizhu}</p><p className="muted">{pan.calculationTime} · 北京时间
          {querent && <> · 年命{branches[querent.nianming]} · 行年{stems[querent.xingnian_gan]}{branches[querent.xingnian]}</>}</p></div>
        <div className="pan-block bg-primary/10 px-5 py-3 text-center"><span className="block text-xs tracking-widest">月将</span><strong className="text-2xl text-primary">{branches[pan.yuejiang]}</strong></div>
      </div>
    </section>
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <section className="panel"><h2>三传</h2><p className="muted">{methods[pan.jiuzongmen]}</p>
        {transmissions.map(([branch, general, stem, relation], index) => <div key={index} className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-3 py-4 text-center">
          <div><small>{stages[index]}</small><small className="muted">{kin[relation + 2]}</small></div>
          <div><span className="pan-general">{generals[general]}</span><div className="pan-sign"><small>{stems[stem]}</small><strong>{branches[branch]}</strong><small>{elements[branchElements[branch]]} · {states[mod(branchElements[branch] - period.wang, 5)]}</small></div></div>
        </div>)}
      </section>
      <section className="panel"><h2>四课</h2><p className="muted">从右至左为一至四课</p>
        <div className="lesson-columns">{lessons.map((lesson, index) => {
          const [lower, upper] = pan.sike.slice(index * 2, index * 2 + 2);
          return <div className="pan-block lesson-column" key={lesson} style={{ gridColumn: 4 - index, gridRow: 1 }}>
            <small>{lesson}</small><span className="pan-general">{riding(upper)}</span>
            <div className="pan-sign"><small>{dun(upper)}</small><strong>{branches[upper]}</strong><small>{elements[branchElements[upper]]}</small></div>
            <span className="badge badge-soft badge-primary my-3">{relations[index][0] === 0 ? '不生不克' : relations[index][1]}</span>
            <span className="pan-general">{riding(index === 0 ? stemLodgings[lower] : lower)}</span>
            <div className="pan-sign"><span/><strong>{index === 0 ? stems[lower] : branches[lower]}</strong><small>{elements[index === 0 ? stemElements[lower] : branchElements[lower]]}</small></div>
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
    <section className="panel"><h2>天地盘</h2>
      <p className="muted">十二宫位 · 天盘在上，地盘在下</p>
      <div className="pan-board">
        <div className="pan-center"><p className="pillars">{pan.sizhu}</p><p>{pan.shunni === 1 ? '天将顺布' : '天将逆布'}</p></div>
        {pan.tianpan.map((branch, ground) => <div className="pan-palace" key={ground} style={{ gridArea: palacePositions[ground] }}>
          <span className="pan-ground" aria-label={'地盘' + branches[ground]}>{branches[ground]}</span>
          <span className="pan-general relative">{generals[pan.tianjiang[ground]]}</span>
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
    <section className="panel" id="kejing-results"><h2>解盘信息</h2><h3>课经命中</h3>
      {!visibleMatches.length && <p>本盘没有命中已实现的课经规则。</p>}
      {(integrated ? visibleMatches : [...visibleMatches].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))).map((match, index) => <section className="inset" key={index}>
        <h4>{match.name} {match.guaSymbol}</h4>
        <p>{match.description}</p>
        {match.xiang && <blockquote>{match.xiang}</blockquote>}
        <RuleEvidence evidence={match.evidence} />
        {match.details.map((detail, i) => <p key={i}>{detail}</p>)}
        {'candidates' in match.evidence && <a href="#shehai-evidence">查看涉害裁决</a>}
      </section>)}
      {coverageNotices.map(notice => <p key={notice} className="muted">{notice}</p>)}
      {notEvaluated.map((rule, index) => <p key={index}>{rule.name} · {rule.notice}</p>)}
    </section>
    <CalculationEvidence pan={pan} />
    <section className="panel"><h2>毕法</h2>
      {bifa.length === 0 && <p>{integrated ? '本盘没有命中已实现的毕法规则。' : '当前公开版尚无可自动判定的毕法规则。'}</p>}
      {bifa.map((hit, index) => <section className="inset" key={index}>
        <h3>{hit.name}</h3>
        {hit.details.map((detail, i) => <p key={i}>{detail}</p>)}
        {hit.pending && <p>人物资料不足，部分条件尚待评估。</p>}
      </section>)}
      <a href="/bifa">浏览毕法目录</a>
    </section>
  </article>;
}
