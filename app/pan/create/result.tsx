import { branches, elements, evaluateBiFa, evaluateKeJing, generals, methods, seasonalPeriod, sexagenaryDayIndex, stems, withPeople } from '../../../src/core/index.js';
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
const hiddenMatches = new Set(['sanchuan.tianpan_shunchuan']);

export function PanResult({ pan }: { pan: ReturnType<typeof withPeople> }) {
  const { matches, coverageNotices, notEvaluated } = evaluateKeJing(pan);
  const visibleMatches = matches.filter(match => !hiddenMatches.has(match.code));
  const biFa = evaluateBiFa(pan);
  const transmissions = [
    [pan.sanchuan0, pan.sanchuan0tianjiang, pan.xundun0, pan.liuqin0],
    [pan.sanchuan1, pan.sanchuan1tianjiang, pan.xundun1, pan.liuqin1],
    [pan.sanchuan2, pan.sanchuan2tianjiang, pan.xundun2, pan.liuqin2],
  ];
  const relations = [pan.wuxingShengke0, pan.wuxingShengke1, pan.wuxingShengke2, pan.wuxingShengke3];
  const head = xunHead(sexagenaryDayIndex(pan)!);
  const period = seasonalPeriod(pan.calculationTime);
  const dun = (branch: number) => stems[mod(branch - head, 12)];
  const riding = (branch: number) => generals[pan.tianjiang[pan.tianpan.indexOf(branch)]];
  return <article className="result">
    <section className="panel">
      <h2>盘面</h2>
      <p className="pillars">{pan.sizhu}</p>
      <p>{pan.calculationTime} · 北京时间</p>
      <dl className="facts">
        <div><dt>月将</dt><dd>{branches[pan.yuejiang]}</dd></div>
        <div><dt>贵人</dt><dd>{pan.guirenPeriod === 'day' ? '昼贵' : '夜贵'} · {pan.shunni === 1 ? '顺行' : '逆行'}</dd></div>
        <div><dt>月令</dt><dd>{period.name} · {elements[period.wang]}旺 · {elements[period.xiang]}相</dd></div>
        <div><dt>旬空</dt><dd>{branches[mod(head + 10, 12)]}{branches[mod(head + 11, 12)]}</dd></div>
      </dl>
      <h3>年命行年</h3>
      <div className="scroll"><table><thead><tr><th>人物</th><th>性别</th><th>年命</th><th>行年</th></tr></thead>
        <tbody>{pan.context.people.map((person, index) => <tr key={index}>
          <th scope="row">{person.role === 'querent' ? '占者' : roles[person.role]}</th>
          <td>{person.gender === 'male' ? '男' : '女'}</td><td>{branches[person.nianming]}</td>
          <td>{stems[person.xingnian_gan]}{branches[person.xingnian]}</td>
        </tr>)}</tbody></table></div>
    </section>
    <section className="panel"><h2>三传</h2><p>{methods[pan.jiuzongmen]}</p>
      <div className="scroll"><table><thead><tr><th>传</th><th>支神</th><th>天将</th><th>旬遁</th><th>六亲</th><th>旺衰</th></tr></thead>
        <tbody>{transmissions.map(([branch, general, stem, relation], index) => <tr key={index}>
          <th scope="row">{stages[index]}</th><td>{branches[branch]}</td><td>{generals[general]}</td>
          <td>{stems[stem]}</td><td>{kin[relation + 2]}</td><td>{states[mod(branchElements[branch] - period.wang, 5)]}</td>
        </tr>)}</tbody></table></div>
      <h3>四课</h3>
      <div className="scroll"><table><thead><tr><th>课</th><th>下神</th><th>上神</th><th>下神天将</th><th>上神天将</th><th>生克</th></tr></thead>
        <tbody>{lessons.map((lesson, index) => {
          const [lower, upper] = pan.sike.slice(index * 2, index * 2 + 2);
          return <tr key={lesson}><th scope="row">{lesson}</th>
            <td>{index === 0 ? stems[lower] : branches[lower]}{elements[index === 0 ? stemElements[lower] : branchElements[lower]]}</td>
            <td>{dun(upper)}{branches[upper]}{elements[branchElements[upper]]}</td>
            <td>{riding(index === 0 ? stemLodgings[lower] : lower)}</td><td>{riding(upper)}</td>
            <td>{relations[index][0] === 0 ? '不生不克' : relations[index][1]}</td>
          </tr>;
        })}</tbody></table></div>
    </section>
    <section className="panel"><h2>天地盘</h2>
      <div className="palaces">
        <div className="palace-center"><p>天盘在上 · 地盘在下</p><p>{pan.shunni === 1 ? '天将顺布' : '天将逆布'}</p></div>
        {pan.tianpan.map((branch, ground) => <div className="palace" key={ground} style={{ gridArea: palacePositions[ground] }}>
          <span className="palace-general">{generals[pan.tianjiang[ground]]}</span>
          <div><small>{dun(branch)}</small> <strong>{branches[branch]}</strong> <small>{elements[branchElements[branch]]}</small></div>
          <span className="palace-ground" aria-label={'地盘' + branches[ground]}>{branches[ground]}</span>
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
      {visibleMatches.sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary)).map(match => <section className="inset" key={match.code}>
        <h4>{match.name} {match.guaSymbol}</h4>
        <p>{match.description}</p>
        {match.xiang && <blockquote>{match.xiang}</blockquote>}
        <RuleEvidence evidence={match.evidence} />
        {'candidates' in match.evidence && <a href="#shehai-evidence">查看涉害裁决</a>}
      </section>)}
      {coverageNotices.map(notice => <p key={notice} className="muted">{notice}</p>)}
      {notEvaluated.map(rule => <p key={rule.code}>{rule.name} · {rule.notice}</p>)}
    </section>
    <CalculationEvidence pan={pan} />
    <section className="panel"><h2>毕法</h2>
      {biFa.length === 0 && <p>当前公开版尚无可自动判定的毕法规则。</p>}
      <a href="/bifa">浏览毕法目录</a>
    </section>
  </article>;
}
