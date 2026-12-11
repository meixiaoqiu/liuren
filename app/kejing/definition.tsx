import type { KnowledgeDefinition, KnowledgeTrace } from '../../src/core/index.js';

const effects = new Map([
  ['increase', ['增强', 'badge-success badge-soft']], ['reduce', ['减损', 'badge-warning badge-soft']],
  ['resolve', ['例外', 'badge-info badge-soft']], ['neutral', ['中性', 'badge-ghost']],
]);

export function Definition({ name, definition, trace }: { name: string; definition: KnowledgeDefinition; trace?: KnowledgeTrace }) {
  const evidence = trace?.view === 'lesson-conditions' ? trace : trace?.summary;
  return <>
    {definition.description && <p className="mt-1 leading-7 text-base-content/65">{definition.description}</p>}
    {definition.xiang && <p className="mt-2 italic leading-7 text-base-content/55">{definition.xiang}</p>}
    <section className="pan-block mt-5 bg-base-200/45 px-4 py-4 sm:px-5" aria-label={name + '：成立条件'}>
      <h3 className="text-sm font-semibold tracking-wide text-base-content/70">成立条件</h3>
      {definition.foundations.length ? <ol className="mt-4 space-y-4">{definition.foundations.map((item, index) => {
        const match = evidence?.foundations.find(condition => condition.title === item.title);
        return <li key={index} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-2">
          <span className="grid size-7 place-items-center rounded-full bg-primary/12 text-xs font-semibold text-primary">{index + 1}</span>
          <div><div className="flex flex-wrap items-center justify-between gap-2"><strong>{item.title}</strong>
            {match && <span className={`badge badge-soft ${match.matched === false ? 'badge-ghost' : 'badge-success'}`}>{match.matched === false ? '本盘未命中' : '本盘命中'}</span>}
          </div><p className="mt-1 text-sm leading-6 text-base-content/65">{item.description}</p>
            {match?.current && match.matched !== false && <p className="mt-1 text-xs leading-5 text-base-content/55">当前盘：{match.current}</p>}
          </div>
        </li>;
      })}</ol> : <p className="mt-3 text-sm leading-6 text-base-content/45">当前正式规则尚未结构化录入本课成立条件，详情页不根据课义简介反推。</p>}
    </section>
    <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label={name + '：增益和减损条件'}>
      <h3 className="text-sm font-semibold tracking-wide text-base-content/70">增益和减损条件</h3>
      {definition.judgments.length ? <div className="mt-3 space-y-3">{definition.judgments.map((item, index) => {
        const effect = effects.get(item.effect ?? '');
        const match = evidence?.judgments.find(judgment => judgment.label === item.label);
        return <div key={index} className="border-l-2 border-primary/35 pl-4">
          <div className="flex flex-wrap items-center gap-2">
            {effect && <span className={`badge ${effect[1]}`}>{effect[0]}</span>}<strong>{item.label}</strong>
            <span className={`badge badge-soft ${match && match.matched !== false ? 'badge-success' : 'badge-ghost'}`}>
              {match ? match.matched === false ? '本盘未触发' : '本盘命中' : '静态条件'}
            </span>
          </div><p className="mt-1 text-sm leading-6 text-base-content/60">{item.description}</p>
          {match?.evidence && match.matched !== false && <p className="mt-1 text-xs leading-5 text-base-content/55">当前盘：{match.evidence}</p>}
        </div>;
      })}</div> : <p className="mt-3 text-sm leading-6 text-base-content/45">
        {definition.foundations.length ? '当前正式规则未为本课定义独立的增益、减损或例外条件；详情页不补写。'
          : '当前正式规则尚未结构化录入本课成立条件与增益减损条件，详情页不根据课义简介反推。'}
      </p>}
    </section>
  </>;
}
