import type { ReactNode } from 'react';
import { quickReference } from '../../src/core/index.js';

function Table({ headings, rows }: { headings: string[]; rows: ReactNode[][] }) {
  return <div className="scroll"><table><thead><tr>{headings.map(heading => <th scope="col" key={heading}>{heading}</th>)}</tr></thead>
    <tbody>{rows.map(([label, ...values], index) => <tr key={index}><th scope="row">{label}</th>
      {values.map((value, column) => <td key={column}>{value}</td>)}</tr>)}</tbody></table></div>;
}
function Card({ title, children }: { title: string; children: ReactNode }) {
  return <section className="panel"><h2>{title}</h2>{children}</section>;
}

export default function ReferencePage() {
  const data = quickReference();
  return <>
    <h1>公共速查</h1>
    <div className="reference-grid">
      <Card title="四孟、四仲、四季"><Table headings={['类', '地支']} rows={data.categories.map(row => [row.name, row.branches.join('、')])} /></Card>
      <Card title="十天干"><Table headings={['天干', '阴阳', '五行']} rows={data.stems.map(row => [row.name, row.polarity, row.element])} /></Card>
      <Card title="十二地支"><Table headings={['地支', '阴阳', '五行']} rows={data.branches.map(row => [row.name, row.polarity, row.element])} /></Card>
      <Card title="五行生克"><p>相生 · {data.generatingCycle.join(' → ')}</p><p>相克 · {data.overcomingCycle.join(' → ')}</p></Card>
      <Card title="十干五合"><p>{data.stemCombinations.join('、')}</p></Card>
      <Card title="十干寄宫"><Table headings={['天干', '寄宫']} rows={data.stemLodgings.map(row => [row.stem, row.branch])} /></Card>
      <Card title="地支合冲害破"><Table headings={['关系', '地支']} rows={[
        ['六合', data.liuhe.join('、')], ['六冲', data.clashes.join('、')], ['六害', data.harms.join('、')], ['六破', data.breaks.join('、')],
      ]} /></Card>
      <Card title="三合"><Table headings={['地支', '五行']} rows={data.sanhe.map(row => [row.branches, row.element])} /></Card>
      <Card title="刑"><Table headings={['刑名', '次序']} rows={data.punishments.map(row => [row.label, row.relations.join('、')])} /></Card>
      <Card title="旺相休囚死"><Table headings={['时令', '旺', '相', '休', '囚', '死']} rows={data.prosperity.map(row => [
        <>{row.season}{'note' in row && <small>{row.note}</small>}</>, row.旺, row.相, row.休, row.囚, row.死,
      ])} /></Card>
      <Card title="六旬旬空"><Table headings={['旬', '旬空']} rows={data.voids.map(row => [row.旬, row.空])} /></Card>
      <Card title="十二月将"><Table headings={['地支', '月将', '节气范围']} rows={data.monthGenerals.map(row => [row.branch, row.name, row.range])} /></Card>
      <Card title="十二天将顺序"><p>{data.heavenlyGenerals.join(' → ')}</p></Card>
      <Card title="灾厄课 · 月神"><Table headings={['月建', '季节', '丧车', '游魂', '伏殃', '三丘', '五墓']} rows={data.zaieMonthly.map(row =>
        [row.month_name, row.season, row.sangche, row.youhun, row.fuyang, row.sanqiu, row.wumu])} /></Card>
      <Card title="灾厄课 · 岁神"><Table headings={['太岁', '病符', '丧门', '吊客', '岁虎']} rows={data.zaieYearly.map(row =>
        [row.year_name, row.bingfu, row.sangmen, row.diaoke, row.suihu])} /></Card>
      <Card title="三丘五墓"><Table headings={['季节', '月建', '三丘', '五墓']} rows={data.zaieQiuMu.map(row =>
        [row.season, row.month_set, row.sanqiu, row.wumu])} /></Card>
    </div>
  </>;
}
