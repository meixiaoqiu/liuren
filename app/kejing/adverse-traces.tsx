import type { KnowledgeTrace } from '../../src/core/index.js';

function Notes({ title, items }: { title: string; items: string[] }) {
  return items.length > 0 && <details className="mt-4 text-sm text-base-content/55">
    <summary className="cursor-pointer">{title}</summary>
    <ul className="mt-2 list-disc space-y-1 pl-5">{items.map(item => <li key={item}>{item}</li>)}</ul>
  </details>;
}

export function SiqiTrace({ trace }: { trace: Extract<KnowledgeTrace, { view: 'siqi' }> }) {
  return <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label="死奇判断过程">
    <h3 className="font-semibold">死奇判断</h3>
    <div className="mt-4 grid gap-3 md:grid-cols-2">
      <div className="pan-block bg-base-100/75 px-4 py-4">
        <strong>初传与四课上神</strong>
        <p className="mt-2 text-sm leading-6 text-base-content/70">初传即{trace.initial}（天罡辰发用）。</p>
        <p className="mt-1 text-sm leading-6 text-base-content/70">四课上神：{trace.upperBranches.map((branch, index) => `第${index + 1}课 ${branch}`).join('、')}。</p>
      </div>
      <div className="pan-block bg-base-100/75 px-4 py-4"><strong>命中路线</strong>
        {trace.routes.length ? <ul className="mt-2 space-y-1 text-sm leading-6 text-base-content/70">
          {trace.routes.map(route => <li key={route.lesson}>第{route.lesson}课（{route.polarity}）：上神为辰。</li>)}
        </ul> : <p className="mt-2 text-sm leading-6 text-base-content/55">无</p>}
      </div>
    </div>
    <p className="mt-4 text-sm leading-6 text-base-content/70">天罡所临地盘：<strong>{trace.ground}</strong>。</p>
    {trace.judgments.length > 0 && <div className="mt-4"><strong className="text-sm">附加判断</strong>
      <ul className="mt-2 space-y-2">{trace.judgments.map(item => <li key={item.label} className="text-sm leading-6">
        <span className="font-medium">{item.label}</span>：{item.evidence}
      </li>)}</ul>
    </div>}
    <Notes title="异说与尚未覆盖项" items={trace.uncovered} />
  </section>;
}

export function YangjiuTrace({ trace }: { trace: Extract<KnowledgeTrace, { view: 'yangjiu' }> }) {
  return <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label="殃咎判断过程">
    <h3 className="font-semibold">殃咎判断</h3>
    <p className="mt-2 text-sm leading-6 text-base-content/60">七条路线任一成立即成课；同盘命中的路线全部保留。</p>
    <div className="mt-4 grid gap-3 md:grid-cols-2">{trace.groups.map(group => {
      const matched = group.routes.some(route => route.matched);
      return <div className={`pan-block px-4 py-4 ${matched ? 'bg-primary/10 ring-1 ring-primary/25' : 'bg-base-100/75'}`} key={group.title}>
        <div className="flex items-center justify-between gap-3"><strong>{group.title}</strong>
          <span className={`text-sm font-medium ${matched ? 'text-primary' : 'text-base-content/45'}`}>{matched ? '成立' : '不成立'}</span>
        </div>
        {group.routes.map(route => <div key={route.label}>
          {group.title === '递克' && <p className="mt-3 text-sm font-medium">{route.label}：{route.matched ? '成立' : '不成立'}</p>}
          <ul className="mt-2 space-y-1 text-sm leading-6 text-base-content/65">{route.details.map((item, index) => <li key={index}>{item}</li>)}</ul>
        </div>)}
      </div>;
    })}</div>
    <Notes title="吉凶判断、异说与尚未程序化项" items={trace.uncovered} />
  </section>;
}

export function ZaieTrace({ trace }: { trace: Extract<KnowledgeTrace, { view: 'zaie' }> }) {
  return <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label="灾厄判断过程">
    <h3 className="font-semibold">灾厄判断</h3>
    <div className="mt-4 grid gap-3 md:grid-cols-3">{[['月建', trace.month], ['太岁', trace.year], ['初传', trace.initial]].map(([title, value]) =>
      <div key={title} className="pan-block bg-base-100/75 px-4 py-4"><strong>{title}</strong>
        <p className="mt-2 text-sm leading-6 text-base-content/70">{value}</p>
      </div>)}</div>
    <div className="mt-4"><strong className="text-sm">九煞定位</strong>
      <div className="mt-2 overflow-x-auto"><table className="table table-sm">
        <thead><tr><th scope="col">神煞</th><th scope="col">所在地支</th><th scope="col">是否发用</th></tr></thead>
        <tbody>{trace.signs.map(sign => <tr key={sign.title} className={sign.matched ? 'text-primary font-semibold' : 'text-base-content/55'}>
          <th scope="row">{sign.title}</th><td>{sign.branch}</td><td>{sign.matched ? '发用' : '未发用'}</td>
        </tr>)}</tbody>
      </table></div>
    </div>
    <Notes title="附加条件与尚未实现项" items={trace.uncovered} />
  </section>;
}

export function GuimuTrace({ trace }: { trace: Extract<KnowledgeTrace, { view: 'guimu' }> }) {
  return <section className="pan-block mt-4 bg-base-200/45 px-4 py-4 sm:px-5" aria-label="鬼墓判断过程">
    <h3 className="font-semibold">鬼墓判断</h3>
    <p className="mt-2 text-sm leading-6 text-base-content/60">日鬼发用，且初传同时为日干墓或日支墓；否则不成立。</p>
    <div className="mt-4 grid gap-3 md:grid-cols-2">{trace.cards.map(card =>
      <div key={card.title} className={`pan-block px-4 py-4 ${card.matched ? 'bg-primary/10 ring-1 ring-primary/25' : 'bg-base-100/75'}`}>
        <div className="flex items-center justify-between gap-3"><strong>{card.title}</strong>
          <span className={`text-sm font-medium ${card.matched ? 'text-primary' : 'text-base-content/45'}`}>{card.matched ? '成立' : '不成立'}</span>
        </div><p className="mt-2 text-sm leading-6 text-base-content/65">{card.description}</p>
      </div>)}</div>
    <div className="mt-4 pan-block bg-base-100/75 px-4 py-3 text-sm leading-6">
      <p>命中路线：{trace.routes.length ? trace.routes.join('、') : '（无）'}</p>
      <p className="font-medium text-primary">→ 鬼墓课成立</p>
    </div>
    {trace.judgments.length > 0 && <div className="mt-4 pan-block bg-base-100/75 px-4 py-3 text-sm leading-6">
      <p className="font-semibold">附加判断</p><ul className="mt-2 space-y-1">
        {trace.judgments.map(item => <li key={item.label}><span className="font-medium">{item.label}</span>：{item.evidence}</li>)}
      </ul>
    </div>}
    <Notes title="尚未程序化项" items={trace.uncovered} />
  </section>;
}
