import type { ReactNode } from 'react';
import { quickReference } from '../../src/core/index.js';

const anchors = [
  ['分类', 'categories'], ['干支', 'stems-branches'], ['五行', 'elements'], ['寄宫', 'lodgings'],
  ['地支关系', 'relations'], ['旺衰', 'prosperity'], ['旬空', 'voids'], ['月将', 'month-generals'],
  ['天将', 'heavenly-generals'], ['神煞', 'shensha'],
];

function Table({ headings, rows }: { headings: string[]; rows: ReactNode[][] }) {
  return <div className="min-w-0 overflow-x-auto"><table className="table table-sm">
    <thead><tr>{headings.map(heading => <th scope="col" key={heading}>{heading}</th>)}</tr></thead>
    <tbody>{rows.map(([label, ...values], index) => <tr key={index}><th className="text-primary" scope="row">{label}</th>
      {values.map((value, column) => <td key={column}>{value}</td>)}</tr>)}</tbody>
  </table></div>;
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return <div className="card pan-data-card min-w-0 shadow-sm"><div className="card-body">
    <h2 className="card-title">{title}</h2>{children}
  </div></div>;
}

export default function ReferencePage() {
  const data = quickReference();
  return <div className="reference-page">
    <header className="mb-6">
      <h1>速查</h1>
      <p className="mt-2 text-sm leading-6 text-base-content/55">大六壬常用基础规则备忘。以项目现行计算口径为准，便于排盘与课经开发时快速核对。</p>
      <p className="mt-1 text-sm leading-6 text-base-content/55">本页为开发与排盘时的基础规则速查；课体成立条件仍以课经及程序规则为准。</p>
    </header>
    <nav className="mb-8 flex flex-wrap gap-2" aria-label="页面内导航">
      {anchors.map(([label, id]) => <a key={id} href={'#' + id} className="rounded-lg bg-base-100 px-3 py-2 text-sm font-medium shadow-sm transition hover:text-primary">{label}</a>)}
    </nav>
    <div className="flex flex-col gap-6">
      <section id="categories" className="scroll-mt-24"><Card title="四孟、四仲、四季">
        <div className="grid gap-3 sm:grid-cols-3">{data.categories.map(row =>
          <div className="bg-base-200/45 px-4 py-3" key={row.name}><strong>{row.name}</strong><span className="ml-3 font-semibold text-primary">{row.branches.join('　')}</span></div>)}</div>
      </Card></section>
      <section id="stems-branches" className="grid scroll-mt-24 gap-6 lg:grid-cols-2">
        <Card title="天干阴阳五行"><Table headings={['干支', '阴阳', '五行']} rows={data.stems.map(row => [row.name, row.polarity, row.element])} /></Card>
        <Card title="地支阴阳五行"><Table headings={['干支', '阴阳', '五行']} rows={data.branches.map(row => [row.name, row.polarity, row.element])} /></Card>
      </section>
      <section id="elements" className="grid scroll-mt-24 gap-6 lg:grid-cols-2">
        <Card title="五行生克">
          <p className="text-sm text-base-content/55">相生</p><p className="mt-2 font-semibold text-primary">{data.generatingCycle.join(' → ')}</p>
          <p className="mt-5 text-sm text-base-content/55">相克</p><p className="mt-2 font-semibold text-primary">{data.overcomingCycle.join(' → ')}</p>
        </Card>
        <Card title="十干五合"><div className="flex flex-wrap gap-3">{data.stemCombinations.map(pair =>
          <span key={pair} className="bg-base-200/60 px-3 py-2 font-semibold text-primary">{pair}合</span>)}</div></Card>
      </section>
      <section id="lodgings" className="scroll-mt-24"><Card title="十干寄宫">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{data.stemLodgings.map(row =>
          <div className="bg-base-200/45 px-3 py-2 text-center" key={row.stem}><strong className="text-primary">{row.stem}</strong>寄{row.branch}</div>)}</div>
      </Card></section>
      <section id="relations" className="scroll-mt-24">
        <h2 className="mb-3 text-xl font-semibold">地支关系</h2>
        <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
          {([['六合', data.liuhe], ['六冲', data.clashes], ['六害', data.harms], ['六破', data.breaks]] as const).map(([title, items]) =>
            <Card title={title} key={title}><div className="flex flex-wrap gap-2">{items.map(pair =>
              <span className="badge badge-primary badge-soft font-semibold" key={pair}>{pair}</span>)}</div></Card>)}
          <Card title="三合"><div className="space-y-2">{data.sanhe.map(row =>
            <div key={row.branches}><strong className="text-primary">{row.branches}</strong><span className="ml-3">{row.element}</span></div>)}</div></Card>
          <Card title="刑"><div className="space-y-4">{data.punishments.map(row =>
            <div key={row.label}><p className="text-sm text-base-content/55">{row.label}</p><p className="mt-1 font-semibold text-primary">{row.relations.join('　')}</p></div>)}</div></Card>
        </div>
      </section>
      <section id="prosperity" className="scroll-mt-24"><Card title="旺相休囚死"><Table headings={['时令', '旺', '相', '休', '囚', '死']} rows={data.prosperity.map(row => [
        <>{row.season}{'note' in row && <span className="block whitespace-nowrap text-xs font-normal text-base-content/45">{row.note}</span>}</>,
        row.旺, row.相, row.休, row.囚, row.死,
      ])} /></Card></section>
      <section id="voids" className="scroll-mt-24"><Card title="六旬旬空"><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {data.voids.map(row => <div key={row.旬} className="bg-base-200/45 px-4 py-3"><strong>{row.旬}</strong><span className="ml-3 text-primary">{row.空}</span></div>)}
      </div></Card></section>
      <section id="month-generals" className="scroll-mt-24"><Card title="十二月将">
        <Table headings={['地支', '月将', '节气范围']} rows={data.monthGenerals.map(row => [row.branch, <strong>{row.name}</strong>, <span className="whitespace-nowrap">{row.range}</span>])} />
      </Card></section>
      <section id="heavenly-generals" className="scroll-mt-24"><Card title="十二天将顺序"><div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
        {data.heavenlyGenerals.map(general => <div key={general} className="bg-base-200/45 px-3 py-2 text-center font-semibold text-primary">{general}</div>)}
      </div></Card></section>
      <section id="shensha" className="scroll-mt-24">
        <h2 className="mb-3 text-xl font-semibold">神煞</h2>
        <p className="mb-4 text-sm leading-6 text-base-content/55">本表记录项目已经冻结并投入程序使用的神煞口径。同名神煞在不同古籍、不同章节可能存在异法，不自动视为同一算法。</p>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Card title="灾厄课·月神（按月建）">
            <p className="mb-3 text-xs leading-5 text-base-content/55">丧车又名丧魂；伏殃又名天鬼煞。三丘与五墓按月建所属季节查表，与日干墓无关。</p>
            <Table headings={['月建', '丧车', '游魂', '伏殃', '三丘', '五墓', '季节']} rows={data.zaieMonthly.map(row =>
              [row.month_name, row.sangche, row.youhun, row.fuyang, row.sanqiu, row.wumu, <span className="text-base-content/60">{row.season}</span>])} />
          </Card>
          <Card title="灾厄课·岁神（按太岁）">
            <p className="mb-3 text-xs leading-5 text-base-content/55">病符 = 旧太岁 = 岁后一辰；丧门 = 岁前二辰；吊客 = 岁后二辰；岁虎 = 岁后四辰。</p>
            <Table headings={['太岁', '病符', '丧门', '吊客', '岁虎']} rows={data.zaieYearly.map(row =>
              [row.year_name, row.bingfu, row.sangmen, row.diaoke, row.suihu])} />
          </Card>
          <Card title="三丘五墓（季节）">
            <p className="mb-3 text-xs leading-5 text-base-content/55">五墓为三丘冲位；本表采用《灾厄课》当前冻结的季煞口径，不使用日干墓，也不进入四季土旺十八日。</p>
            <Table headings={['季节', '月建', '三丘', '五墓']} rows={data.zaieQiuMu.map(row => [row.season, row.month_set, row.sanqiu, row.wumu])} />
          </Card>
        </div>
      </section>
    </div>
  </div>;
}
