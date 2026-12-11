import type { ReactNode } from 'react';
import type { KnowledgeTrace } from '../../src/core/index.js';

function Card({ title, children }: { title: string; children: ReactNode }) {
  return <div className="pan-block bg-base-100/75 px-4 py-4"><strong>{title}</strong>{children}</div>;
}

function Uncovered({ title, items, spaced = false }: { title: string; items: string[]; spaced?: boolean }) {
  return items.length ? <details className="mt-4 text-sm text-base-content/55">
    <summary className="cursor-pointer">{title}</summary>
    <ul className={`mt-2 list-disc pl-5 ${spaced ? 'space-y-1' : ''}`}>{items.map(item => <li key={item}>{item}</li>)}</ul>
  </details> : null;
}

export function LongzhanTrace({ trace }: { trace: Extract<KnowledgeTrace, { view: 'longzhan' }> }) {
  return <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label="龙战判断过程">
    <h3 className="font-semibold">龙战判断</h3>
    <div className="mt-4 grid gap-3 md:grid-cols-3">
      <Card title="当前日支"><p className="mt-2 text-sm">{trace.day}</p></Card>
      <Card title="当前初传"><p className="mt-2 text-sm">{trace.initial}</p></Card>
      <Card title="当前占者行年"><p className="mt-2 text-sm">{trace.movingYear}</p></Card>
    </div>
    <p className="mt-4 text-sm leading-6 text-base-content/70">三者同位于{trace.branch}，龙战课成立。</p>
    {trace.judgments.length > 0 && <div className="mt-4"><strong className="text-sm">附加判断</strong>
      <ul className="mt-2 space-y-2">{trace.judgments.map(item => <li key={item.title} className="text-sm">
        <span className="font-medium">{item.title}</span>：{item.detail}
      </li>)}</ul>
    </div>}
    <Uncovered title="异说与尚未覆盖项" items={trace.uncovered} spaced />
  </section>;
}

export function HemeiTrace({ trace }: { trace: Extract<KnowledgeTrace, { view: 'hemei' }> }) {
  const { dayLodging, dayBranch, dayUpper, branchUpper } = trace;
  const state = (matched: boolean) => <strong>{matched ? '成立' : '不成立'}</strong>;
  return <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label="和美判断过程">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h3 className="font-semibold">和美判断（正文三路结构）</h3>
        <p className="mt-1 text-sm text-base-content/55">日干寄宫{dayLodging}、干上神{dayUpper}；日支{dayBranch}、支上神{branchUpper}；三传{trace.transmissions.join('、')}。</p>
      </div><span className="badge badge-primary badge-soft">和美成立</span>
    </div>
    <div className="mt-4 grid gap-3 md:grid-cols-3">
      <Card title="一、干支交互作六合"><p className="mt-3 text-sm leading-6 text-base-content/65">
        日干寄宫{dayLodging}与支上神{branchUpper}，并且日支{dayBranch}与干上神{dayUpper}：{state(trace.cross)}。
      </p></Card>
      <Card title="二、干支各与本位上神作六合"><p className="mt-3 text-sm leading-6 text-base-content/65">
        日干寄宫{dayLodging}与干上神{dayUpper}，并且日支{dayBranch}与支上神{branchUpper}：{state(trace.same)}。
      </p></Card>
      <Card title="三、干支上神与一传作三合"><p className="mt-3 text-sm leading-6 text-base-content/65">
        干上神{dayUpper}、支上神{branchUpper}与三传中的一支：{state(trace.threeHarmony)}。
        {trace.matchedTransmission && <> 命中{trace.matchedTransmission}。</>}
      </p></Card>
    </div>
    <Uncovered title="尚未纳入主体判断的异说与课义" items={trace.uncovered} />
  </section>;
}
