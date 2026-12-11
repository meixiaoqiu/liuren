export function GuaMark({ gua, symbol, boxed = true }: {
  gua?: string | null; symbol?: string | null; boxed?: boolean;
}) {
  return <div className={`gua-symbol grid shrink-0 place-items-center ${boxed ? 'size-20 bg-primary/10' : ''} ${symbol ? 'text-primary' : 'bg-transparent text-transparent'}`}
    data-kejing-gua-slot={symbol ? 'present' : 'empty'} aria-label={symbol ? gua + '卦卦符' : undefined} aria-hidden={symbol ? undefined : true}>
    {symbol || <span className="invisible">䷀</span>}
  </div>;
}

export function KeJingCaseCard({ label, source, reason, kind, reference, href }: {
  label: string; source?: string; reason?: string; kind: string; reference: boolean; href: string;
}) {
  return <a href={href} className="block h-full transition hover:opacity-90">
    <div className="card h-full bg-base-100/70">
      <div className="card-body">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="card-title">{label}</h3>
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-ghost badge-sm">{kind}</span>
            {reference && <span className="badge badge-warning badge-soft">原文参考盘·尚未完整复现</span>}
            <span className="text-primary" aria-hidden="true">↗</span>
          </div>
        </div>
        {source && <p>{source}</p>}
        {reason && <div className="alert alert-soft">{reason}</div>}
      </div>
    </div>
  </a>;
}

export function KeJingCorroboration({ label, source, reason, detail }: {
  label: string; source?: string; reason?: string; detail?: string;
}) {
  return <div className="pan-block bg-base-100/70 px-4 py-4">
    <div className="flex flex-wrap items-center gap-2">
      <span className="badge badge-ghost badge-sm">{source ?? '研究旁证'}</span>
      <strong className="text-sm">{label}</strong>
    </div>
    {(detail || reason) && <p className="mt-2 text-sm leading-6 text-base-content/60">{detail ?? reason}</p>}
    {detail && reason && detail !== reason && <p className="mt-2 text-sm leading-6 text-base-content/60">{reason}</p>}
  </div>;
}
