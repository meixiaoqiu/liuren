import type { ReactNode } from 'react';
import { quickReference } from '../../src/core/index.js';

function Table({ headings, rows }: { headings: string[]; rows: ReactNode[][] }) {
  return <div className="scroll"><table><thead><tr>{headings.map(heading => <th scope="col" key={heading}>{heading}</th>)}</tr></thead>
    <tbody>{rows.map(([label, ...values], index) => <tr key={index}><th scope="row">{label}</th>
      {values.map((value, column) => <td key={column}>{value}</td>)}</tr>)}</tbody></table></div>;
}
function Card({ title, children, id, wide }: { title: string; children: ReactNode; id?: string; wide?: boolean }) {
  return <section id={id} className={wide ? 'panel wide' : 'panel'}><h2>{title}</h2>{children}</section>;
}

export default function ReferencePage() {
  const data = quickReference();
  return <>
    <h1>公共速查</h1>
    <p className="muted">大六壬常用基础规则备忘。课体成立条件以课经及程序规则为准。</p>
    <nav className="reference-toc" aria-label="页面内导航">
      <a href="#categories">四孟四仲四季</a><a href="#stems-branches">干支五行</a>
      <a href="#relations">地支关系</a><a href="#prosperity">旺相休囚死</a>
      <a href="#voids">六旬旬空</a><a href="#month-generals">十二月将</a><a href="#shensha">神煞</a>
    </nav>
    <div className="reference-grid">
      <Card id="categories" title="四孟、四仲、四季" wide><div className="grid gap-3 sm:grid-cols-3">
        {data.categories.map(row => <div className="bg-base-200/60 px-4 py-3" key={row.name}><strong>{row.name}</strong><span className="ml-3 text-primary">{row.branches.join('　')}</span></div>)}
      </div></Card>
      <Card id="stems-branches" title="十天干"><Table headings={['天干', '阴阳', '五行']} rows={data.stems.map(row => [row.name, row.polarity, row.element])} /></Card>
      <Card title="十二地支"><Table headings={['地支', '阴阳', '五行']} rows={data.branches.map(row => [row.name, row.polarity, row.element])} /></Card>
      <Card title="五行生克"><p>相生 · {data.generatingCycle.join(' → ')}</p><p>相克 · {data.overcomingCycle.join(' → ')}</p></Card>
      <Card title="十干五合"><p>{data.stemCombinations.join('、')}</p></Card>
      <Card title="十干寄宫" wide><div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{data.stemLodgings.map(row =>
        <div className="bg-base-200/60 px-3 py-2 text-center" key={row.stem}><strong className="text-primary">{row.stem}</strong>寄{row.branch}</div>)}</div></Card>
      <Card id="relations" title="地支合冲害破" wide><Table headings={['关系', '地支']} rows={[
        ['六合', data.liuhe.join('、')], ['六冲', data.clashes.join('、')], ['六害', data.harms.join('、')], ['六破', data.breaks.join('、')],
      ]} /></Card>
      <Card title="三合"><Table headings={['地支', '五行']} rows={data.sanhe.map(row => [row.branches, row.element])} /></Card>
      <Card title="刑"><Table headings={['刑名', '次序']} rows={data.punishments.map(row => [row.label, row.relations.join('、')])} /></Card>
      <Card id="prosperity" title="旺相休囚死" wide><Table headings={['时令', '旺', '相', '休', '囚', '死']} rows={data.prosperity.map(row => [
        <>{row.season}{'note' in row && <small>{row.note}</small>}</>, row.旺, row.相, row.休, row.囚, row.死,
      ])} /></Card>
      <Card id="voids" title="六旬旬空" wide><Table headings={['旬', '旬空']} rows={data.voids.map(row => [row.旬, row.空])} /></Card>
      <Card id="month-generals" title="十二月将" wide><Table headings={['地支', '月将', '节气范围']} rows={data.monthGenerals.map(row => [row.branch, row.name, row.range])} /></Card>
      <Card title="十二天将顺序" wide><p>{data.heavenlyGenerals.join(' → ')}</p></Card>
      <Card id="shensha" title="灾厄课 · 月神"><Table headings={['月建', '季节', '丧车', '游魂', '伏殃', '三丘', '五墓']} rows={data.zaieMonthly.map(row =>
        [row.month_name, row.season, row.sangche, row.youhun, row.fuyang, row.sanqiu, row.wumu])} /></Card>
      <Card title="灾厄课 · 岁神"><Table headings={['太岁', '病符', '丧门', '吊客', '岁虎']} rows={data.zaieYearly.map(row =>
        [row.year_name, row.bingfu, row.sangmen, row.diaoke, row.suihu])} /></Card>
      <Card title="三丘五墓"><Table headings={['季节', '月建', '三丘', '五墓']} rows={data.zaieQiuMu.map(row =>
        [row.season, row.month_set, row.sanqiu, row.wumu])} /></Card>
    </div>
  </>;
}
