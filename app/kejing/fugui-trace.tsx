import type { KnowledgeTrace } from '../../src/core/index.js';

const effects = { 增强: 'badge-success badge-soft', 减损: 'badge-warning badge-soft', 例外: 'badge-info badge-soft' };

export function FuguiTrace({ trace }: { trace: Extract<KnowledgeTrace, { view: 'fugui' }> }) {
  const grounds = [
    ['天乙发用', `初传${trace.initial}乘天乙贵人，得${trace.strength}气。`],
    ['上下相生', `天盘${trace.initial}${trace.initialElement}临地盘${trace.ground}${trace.groundElement}，${trace.direction}。`],
    ['临日辰年命', `地盘${trace.ground}为${trace.targets.join('、')}。`],
  ];
  return <section className="pan-block mt-4 overflow-hidden bg-base-200/45" aria-label="富贵判断过程">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 className="px-4 pt-4 font-semibold sm:px-5">富贵判断</h3>
      <div className="flex flex-wrap gap-2 px-4 pt-4 sm:px-5">
        <span className="badge badge-success badge-soft">基础：{trace.base}</span>
        <span className="badge badge-primary badge-soft">当前：{trace.current}</span>
      </div>
    </div>
    <div className="mt-4 grid lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
      <div className="px-4 py-4 sm:px-5 lg:border-r lg:border-base-300/70">
        <h4 className="text-sm font-semibold tracking-wide text-base-content/70">成立依据</h4>
        <ol className="mt-4 space-y-4">
          {grounds.map(([title, description], index) => <li className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-2" key={title}>
            <span className="grid size-7 place-items-center rounded-full bg-primary/12 text-xs font-semibold text-primary">{index + 1}</span>
            <div><strong>{title}</strong><p className="mt-1 text-sm leading-6 text-base-content/65">{description}</p></div>
          </li>)}
        </ol>
      </div>
      <div className="border-t border-base-300/70 px-4 py-4 sm:px-5 lg:border-t-0">
        <h4 className="text-sm font-semibold tracking-wide text-base-content/70">课义判断</h4>
        {trace.modifiers.length === 0 ? <div className="mt-4 border-l-2 border-base-300 pl-4">
          <span className="badge badge-ghost">中性</span><strong className="mt-2 block">未见明确增减条件</strong>
          <p className="mt-1 text-sm leading-6 text-base-content/60">富贵课基础吉象成立，当前未触发原典所列的增吉、减吉或豁免条件。</p>
        </div> : <div className="mt-4 space-y-4">{trace.modifiers.map(modifier => <div className="border-l-2 border-primary/35 pl-4" key={modifier.label}>
          <span className={`badge ${effects[modifier.effect]}`}>{modifier.effect}</span>
          <strong className="mt-2 block">{modifier.label}</strong>
          <p className="mt-1 text-sm leading-6 text-base-content/60">{modifier.evidence}</p>
        </div>)}</div>}
      </div>
    </div>
  </section>;
}
