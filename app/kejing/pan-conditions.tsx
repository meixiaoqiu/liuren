import type { KnowledgeTrace } from '../../src/core/index.js';

export function PanConditions({ name, trace }: { name: string; trace: KnowledgeTrace }) {
  if (trace.view === 'yixun') return null;
  const summary = trace.view === 'lesson-conditions' ? trace : trace.summary;
  const conditions = summary?.foundations.filter(item => item.matched !== false) ?? [];
  const judgments = summary?.judgments.filter(item => item.matched !== false) ?? [];
  const effects = {
    increase: ['增强', 'badge-success badge-soft'], reduce: ['减损', 'badge-warning badge-soft'],
    resolve: ['例外', 'badge-info badge-soft'], neutral: ['中性', 'badge-ghost'],
  };
  return <><section className="pan-block mt-5 bg-base-200/45 px-4 py-4 sm:px-5" aria-label={name + '：成立条件'}>
    <h3 className="text-sm font-semibold tracking-wide text-base-content/70">{name.replace(/课$/u, '')}判断 · 成立条件</h3>
    {conditions.length ? <ol className="mt-4 space-y-4">{conditions.map((condition, index) =>
      <li key={index} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-2">
        <span className="grid size-7 place-items-center rounded-full bg-primary/12 text-xs font-semibold text-primary">{index + 1}</span>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong>{condition.title}</strong><span className="badge badge-success badge-soft">已成立</span>
          </div>
          <p className="mt-1 text-sm leading-6 text-base-content/65">{condition.description}</p>
          {condition.current && <p className="mt-1 text-xs leading-5 text-base-content/55">当前盘：{condition.current}</p>}
        </div>
      </li>)}</ol> : <p className="mt-3 text-sm leading-6 text-base-content/45">当前正式规则尚未结构化录入本课成立条件，解盘信息按本盘实际证据展示。</p>}
  </section>
  {judgments.length > 0 && <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label={name + '：增益和减损条件'}>
    <h3 className="text-sm font-semibold tracking-wide text-base-content/70">增益和减损条件</h3>
    <div className="mt-3 space-y-3">{judgments.map((judgment, index) => <div className="border-l-2 border-primary/35 pl-4" key={index}>
      <div className="flex flex-wrap items-center gap-2">
        {judgment.effect && <span className={`badge ${effects[judgment.effect][1]}`}>{effects[judgment.effect][0]}</span>}
        <strong>{judgment.label}</strong><span className="badge badge-success badge-soft">已触发</span>
      </div>
      {judgment.description && <p className="mt-1 text-sm leading-6 text-base-content/60">{judgment.description}</p>}
      {judgment.evidence && <p className="mt-1 text-xs leading-5 text-base-content/55">当前盘：{judgment.evidence}</p>}
    </div>)}</div>
  </section>}</>;
}
