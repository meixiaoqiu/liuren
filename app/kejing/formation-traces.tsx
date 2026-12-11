import type { KnowledgeTrace } from '../../src/core/index.js';

export function LideTrace({ trace }: { trace: Extract<KnowledgeTrace, { view: 'lide' }> }) {
  return <section className="pan-block mt-4 overflow-hidden bg-base-200/45" aria-label="励德分型与四课神位置">
    <h3 className="px-4 pt-4 font-semibold sm:px-5">励德分型与四课神位置</h3>
    <div className="border-t border-base-300/70 px-4 py-4 sm:px-5">
      <h4 className="text-sm font-semibold tracking-wide text-base-content/70">课体分型</h4>
      <p className="mt-1 text-sm leading-6 text-base-content/55">贵前、贵后按所乘天将判断；分型不改变励德课是否成立，只用于辨别微服、蹉跎及相关吉凶。</p>
      {trace.positions.length ? <>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">{trace.positions.map(item =>
          <div key={item.title} className="pan-block bg-base-100/75 px-4 py-3 text-sm leading-6">
            <strong>{item.title}</strong><p className="mt-1 text-base-content/65">上神{item.upper}，乘{item.general}，位置：{item.side}。</p>
          </div>)}</div>
        <div className="mt-3 pan-block bg-base-100/75 px-4 py-3 text-sm leading-6">
          <strong>课体分型：{trace.pattern}</strong>{trace.note && <p className="mt-1 text-base-content/60">{trace.note}</p>}
        </div>
      </> : <p className="mt-3 text-sm text-base-content/55">四课资料不足，未进行课体分型；贵人临卯酉的成课判断不受影响。</p>}
    </div>
  </section>;
}

const roleRows = [
  ['胜光发用', '初传午（胜光）为天马。'], ['太冲居中', '中传卯（太冲）为天驷天车。'], ['神后居末', '末传子（神后）为紫微华盖。'],
];

export function XuangaiTrace({ trace }: { trace: Extract<KnowledgeTrace, { view: 'xuangai' }> }) {
  return <section className="pan-block mt-4 overflow-hidden bg-base-200/45" aria-label="轩盖判断过程">
    <h3 className="px-4 pt-4 font-semibold sm:px-5">轩盖判断</h3>
    <div className="mt-4 grid lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
      <div className="px-4 py-4 sm:px-5 lg:border-r lg:border-base-300/70">
        <h4 className="text-sm font-semibold tracking-wide text-base-content/70">成立依据</h4>
        <ol className="mt-4 space-y-4">{roleRows.map(([title, description], index) =>
          <li className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-2" key={title}>
            <span className="grid size-7 place-items-center rounded-full bg-primary/12 text-xs font-semibold text-primary">{index + 1}</span>
            <div><strong>{title}</strong><p className="mt-1 text-sm leading-6 text-base-content/65">{description}</p></div>
          </li>)}</ol>
      </div>
      <div className="border-t border-base-300/70 px-4 py-4 sm:px-5 lg:border-t-0">
        <h4 className="text-sm font-semibold tracking-wide text-base-content/70">已核实的课义条件</h4>
        {trace.conditions.length ? <div className="mt-3 space-y-3">{trace.conditions.map(item =>
          <div className="border-l-2 border-primary/35 pl-4" key={item.label}>
            <strong className="block">{item.label}</strong><p className="mt-1 text-sm leading-6 text-base-content/60">{item.evidence}</p>
          </div>)}</div> : <p className="mt-3 text-sm leading-6 text-base-content/55">当前未命中已核实的附加条件。</p>}
        <h4 className="mt-5 text-sm font-semibold tracking-wide text-base-content/70">盘面</h4>
        <div className="mt-3 space-y-3">{trace.observations.map(item =>
          <div className="border-l-2 border-base-300 pl-4" key={item.label}>
            <strong className="block text-sm">{item.label}</strong><p className="mt-1 text-sm leading-6 text-base-content/60">{item.evidence}</p>
          </div>)}</div>
        <h4 className="mt-5 text-sm font-semibold tracking-wide text-base-content/70">本课尚未支持的判断项</h4>
        <p className="mt-1 text-xs leading-5 text-base-content/45">以下为原文提到、但本课尚未实现的判断项，不代表当前盘面已触发。</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-base-content/55">
          {trace.uncovered.map(item => <li key={item}>{item}</li>)}
        </ul>
      </div>
    </div>
  </section>;
}

export function ZhanguanTrace({ trace }: { trace: Extract<KnowledgeTrace, { view: 'zhanguan' }> }) {
  const { stem, lodging, day, stemUpper, dayUpper, initial, initialTitle, addition } = trace;
  return <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label="斩关判断过程">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h3 className="font-semibold">斩关判断（正文最小严格口径）</h3>
        <p className="mt-1 text-sm text-base-content/55">日干{stem}寄宫{lodging}、干上神{stemUpper}； 日支{day}、支上神{dayUpper}； 初传为{initial}（{initialTitle}）。</p>
      </div><span className="badge badge-primary badge-soft">斩关成立</span>
    </div>
    <div className="mt-4 grid gap-3 md:grid-cols-2">
      <div className="pan-block bg-base-100/75 px-4 py-4"><strong>① 发用为魁或罡</strong>
        <p className="mt-3 text-sm leading-6 text-base-content/65">
          初传为{initial}， <strong>{trace.isLeader ? `成立（${initialTitle}）` : '不成立'}</strong>。<br />
          （魁指戌，罡指辰；九宗门所称“发用”即初传。）
        </p>
      </div>
      <div className="pan-block bg-base-100/75 px-4 py-4"><strong>② 魁/罡 加临日干寄宫或日支</strong>
        <p className="mt-3 text-sm leading-6 text-base-content/65">日干{stem}的寄宫位为 {lodging}， 该位天盘上神为{stemUpper}； 日支{day}位天盘上神为{dayUpper}。 初传{initial}{addition}： <strong>{trace.isAdded ? '成立' : '不成立'}</strong>。</p>
      </div>
      <div className="pan-block bg-base-100/75 px-4 py-4 md:col-span-2"><strong>③ 最终结论（以上两项同时成立）</strong>
        <p className="mt-3 text-sm leading-6 text-base-content/65">成立：发用为{initialTitle}（{initial}），{addition}， 满足《六壬大全》&quot;魁罡加日辰发用&quot;正文最小严格口径。</p>
        {trace.uncovered.length > 0 && <details className="mt-3 text-sm text-base-content/55">
          <summary className="cursor-pointer">衍生结构（暂不作为必要条件）</summary>
          <ul className="mt-2 list-disc pl-5">{trace.uncovered.map(item => <li key={item}>{item}</li>)}</ul>
        </details>}
      </div>
    </div>
  </section>;
}

export function ContextFormationTrace({ trace }: { trace: Extract<KnowledgeTrace, { view: 'context-formation' }> }) {
  return <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label={trace.title + '过程'}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h3 className="font-semibold">{trace.heading}</h3><p className="mt-1 text-sm text-base-content/55">{trace.intro}</p></div>
      <span className="badge badge-primary badge-soft">{trace.verdict}</span>
    </div>
    <div className="mt-4 grid gap-3 md:grid-cols-2">
      {trace.cards.map(card => <div className="pan-block bg-base-100/75 px-4 py-4" key={card.title}>
        <strong>{card.title}</strong>
        <p className="mt-3 text-sm leading-6 text-base-content/65">
          {card.text}{card.strong && <strong>{card.strong}</strong>}{card.end}
          {card.second && <><br />{card.second.text}{card.second.strong && <strong>{card.second.strong}</strong>}{card.second.end}</>}
        </p>
      </div>)}
      <div className="pan-block bg-base-100/75 px-4 py-4 md:col-span-2"><strong>{trace.conclusion.title}</strong>
        <p className="mt-3 text-sm leading-6 text-base-content/65">{trace.conclusion.text}</p>
        {trace.uncovered.length > 0 && <details className="mt-3 text-sm text-base-content/55">
          <summary className="cursor-pointer">衍生结构（暂不作为必要条件）</summary>
          <ul className="mt-2 list-disc pl-5">{trace.uncovered.map(item => <li key={item}>{item}</li>)}</ul>
        </details>}
      </div>
    </div>
  </section>;
}
