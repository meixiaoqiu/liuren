import type { KnowledgeTrace } from '../../src/core/index.js';
import { GuimuTrace, SiqiTrace, YangjiuTrace, ZaieTrace } from './adverse-traces.js';
import { ContextFormationTrace, LideTrace, XuangaiTrace, ZhanguanTrace } from './formation-traces.js';
import { FuguiTrace } from './fugui-trace.js';
import { HemeiTrace, LongzhanTrace } from './three-card-traces.js';

const effects = {
  increase: ['增强', 'badge-success badge-soft'],
  reduce: ['减损', 'badge-warning badge-soft'],
  resolve: ['例外', 'badge-info badge-soft'],
  neutral: ['中性', 'badge-ghost'],
};

export function LessonTrace({ trace, hideConditions = false }: { trace: KnowledgeTrace; hideConditions?: boolean }) {
  if (trace.view === 'fugui') return <FuguiTrace trace={trace} />;
  if (trace.view === 'hemei') return <HemeiTrace trace={trace} />;
  if (trace.view === 'longzhan') return <LongzhanTrace trace={trace} />;
  if (trace.view === 'siqi') return <SiqiTrace trace={trace} />;
  if (trace.view === 'yangjiu') return <YangjiuTrace trace={trace} />;
  if (trace.view === 'zaie') return <ZaieTrace trace={trace} />;
  if (trace.view === 'lide') return <LideTrace trace={trace} />;
  if (trace.view === 'xuangai') return <XuangaiTrace trace={trace} />;
  if (trace.view === 'zhanguan') return <ZhanguanTrace trace={trace} />;
  if (trace.view === 'context-formation') return <ContextFormationTrace trace={trace} />;
  if (trace.view === 'guimu') return <GuimuTrace trace={trace} />;
  if (trace.view === 'jiuchou') return <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label="九丑判断过程">
    <h3 className="font-semibold">九丑判断</h3>
    <div className="mt-3 space-y-1 text-sm leading-6 text-base-content/70">
      <p>九丑日：{trace.day}</p><p>丑所临地盘：{trace.ground}</p><p>日支：{trace.dayBranch}</p>
      <p className="font-medium text-primary">→ 丑临日支，主体成课</p>
    </div>
    <div className="mt-4 pan-block bg-base-100/75 px-4 py-3 text-sm leading-6">
      <p>四仲时：{trace.fourZhong ? '是' : '否'}</p><p>丑发用：{trace.chouInitial ? '是' : '否'}</p>
      <p className="font-medium">《大全》正文严格形态：{trace.strict ? '是（完全符合《六壬大全》正文严格形态）' : '否'}</p>
    </div>
    {trace.uncovered.length > 0 && <details className="mt-4 text-sm text-base-content/55">
      <summary className="cursor-pointer">尚未程序化项</summary>
      <ul className="mt-2 list-disc space-y-1 pl-5">{trace.uncovered.map(item => <li key={item}>{item}</li>)}</ul>
    </details>}
  </section>;
  if (trace.view === 'yixun') return <section className="pan-block mt-4 overflow-hidden bg-base-200/45" aria-label="一旬周遍格依据">
    <div className="px-4 py-4 sm:px-5">
      <h4 className="text-sm font-semibold tracking-wide text-base-content/70">一旬周遍格依据</h4>
      <p className="mt-3 text-sm leading-6 text-base-content/65">
        {trace.stem}日寄宫{trace.lodging}， 宫上见旬尾{trace.tail}； 日支{trace.dayBranch}上见旬首{trace.head}。 旬尾加干、旬首加支，故独立成立一旬周遍格。
      </p>
      <p className="mt-2 text-xs leading-5 text-base-content/50">本格载于《六壬大全》闭口课篇，但不要求闭口课先成立，也不反向补出闭口课。</p>
    </div>
  </section>;
  if (trace.view === 'paired-transmissions') return <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label={trace.ariaLabel ?? trace.title + '过程'}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h3 className="font-semibold">{trace.title}</h3>{trace.intro && <p className="mt-1 text-sm text-base-content/55">{trace.intro}</p>}</div>
      {trace.result && <span className="badge badge-primary badge-soft">{trace.result}</span>}
    </div>
    {trace.timing && <p className="mt-3 text-xs leading-5 text-base-content/45">{trace.timing}</p>}
    <div className={`mt-4 grid gap-3 ${trace.cards.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>{trace.cards.map(card => <div key={card.title} className="pan-block bg-base-100/75 px-4 py-4">
      <div className="flex items-center justify-between gap-2"><strong>{card.title}</strong>
        {card.entered !== undefined && <span className={`badge ${card.entered ? 'badge-success badge-soft' : 'badge-ghost'}`}>{card.entered ? '已入传' : '未入传'}</span>}
        {card.badges && <div className="flex gap-1.5">{card.badges.map(badge => <span key={badge.text}
          className={`badge badge-soft ${badge.tone === 'success' ? 'badge-success' : 'badge-warning'}`}>{badge.text}</span>)}</div>}
      </div>
      <p className="mt-3 text-sm leading-6 text-base-content/65">{card.description}
        {card.emphasis && <><strong>{card.emphasis}</strong>{card.afterEmphasis}</>}
      </p>
      {card.additional?.map((line, index) => <p className="mt-1 text-sm leading-6 text-base-content/65" key={index}>
        {line.text}{line.emphasis && <strong>{line.emphasis}</strong>}{line.end}
      </p>)}
    </div>)}</div>
    <p className="mt-4 text-sm leading-6 text-base-content/60">{trace.conclusion}</p>
    {Boolean(trace.uncovered?.length) && <details className="mt-4 text-sm text-base-content/55">
      <summary className="cursor-pointer">异说与尚未覆盖项</summary>
      <ul className="mt-2 list-disc space-y-1 pl-5">{trace.uncovered?.map(item => <li key={item}>{item}</li>)}</ul>
    </details>}
  </section>;
  const hasJudgments = trace.judgments.length > 0;
  const notes = trace.uncovered;
  return <>
    {!hideConditions && <section className="pan-block mt-4 overflow-hidden bg-base-200/45" aria-label={trace.title + '过程'} data-lesson-conditions="">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="px-4 pt-4 font-semibold sm:px-5">{trace.title}</h3>
      </div>
      <div className={`mt-4 grid ${hasJudgments ? 'lg:grid-cols-2' : ''}`}>
        <div className={`px-4 py-4 sm:px-5 ${hasJudgments ? 'lg:border-r lg:border-base-300/70' : ''}`}>
          <h4 className="text-sm font-semibold tracking-wide text-base-content/70">成课条件</h4>
          <ol className="mt-4 space-y-4">
            {trace.foundations.map((item, index) => <li key={index} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-2">
              <span className="grid size-7 place-items-center rounded-full bg-primary/12 text-xs font-semibold text-primary">{index + 1}</span>
              <div><strong>{item.title}</strong><p className="mt-1 text-sm leading-6 text-base-content/65">{item.description || item.current}</p></div>
            </li>)}
          </ol>
        </div>
        {hasJudgments && <div className="border-t border-base-300/70 px-4 py-4 sm:px-5 lg:border-t-0">
          <h4 className="text-sm font-semibold tracking-wide text-base-content/70">吉凶判断</h4>
          <div className="mt-3 space-y-3">{trace.judgments.map((item, index) => <div key={index} className="border-l-2 border-primary/35 pl-4">
            {item.effect && <span className={`badge ${effects[item.effect][1]}`}>{effects[item.effect][0]}</span>}
            <strong className="mt-2 block">{item.label}</strong>
            <p className="mt-1 text-sm leading-6 text-base-content/60">{item.evidence}</p>
          </div>)}</div>
        </div>}
      </div>
    </section>}
    {trace.imagery && <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label={trace.imagery.title} data-lesson-imagery="">
      <h3 className="text-sm font-semibold tracking-wide text-base-content/70">{trace.imagery.title}</h3>
      <dl className={`mt-3 grid gap-3 text-sm ${trace.imagery.title === '杂状取象' ? 'sm:grid-cols-2' : ''}`}>
        {trace.imagery.rows.map(row => <div key={row.title} className={row.wide ? 'sm:col-span-2' : undefined}>
          <dt className="text-base-content/45">{row.title}</dt>
          <dd className={`mt-1 ${row.emphasis ? 'font-medium' : ''}`}>{row.description}</dd>
        </div>)}
      </dl>
      <p className="mt-3 text-xs leading-5 text-base-content/50">{trace.imagery.note}</p>
    </section>}
    {notes?.format === 'details' && <details className={`${notes.compact ? 'mt-3' : 'mt-4'} text-sm text-base-content/55`}>
      <summary className="cursor-pointer">{notes.title}</summary>
      <ul className="mt-2 list-disc space-y-1 pl-5">{notes.items.map((item, index) => <li key={index}>{item}</li>)}</ul>
    </details>}
    {notes?.format === 'section' && <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label="盘珠尚未覆盖">
      <h4 className="text-sm font-semibold tracking-wide text-base-content/70">{notes.title}</h4>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-base-content/60">{notes.items.map((item, index) => <li key={index}>{item}</li>)}</ul>
    </section>}
  </>;
}
