'use client';

import { useState } from 'react';

type Report = { id: number; report_number: number; question: string; generated_at?: string };
type Statement = { text: string; refs?: string[] };
type ReportDocument = {
  headline: string; conclusion: string; reasoning?: Statement[];
  progression?: Record<string, Statement>; favorable_factors?: Statement[]; unfavorable_factors?: Statement[]; uncertainties?: string[];
};

function readReport(value: unknown): ReportDocument {
  const document = typeof value === 'string' ? JSON.parse(value) : value;
  const report = document?.report ?? document;
  if (typeof report?.headline !== 'string' || typeof report?.conclusion !== 'string') throw new Error();
  return report;
}

function ReportBody({ report }: { report: ReportDocument }) {
  const list = (items?: Statement[]) => Array.isArray(items) ? items.map((item, index) =>
    typeof item?.text === 'string' ? <p key={index}>{item.text}</p> : null) : null;
  return <div className="mt-3 space-y-4">
    <div><h3>核心判断</h3><strong>{report.headline}</strong><p>{report.conclusion}</p></div>
    {([
      ['推演依据', report.reasoning], ['有利因素', report.favorable_factors], ['不利因素', report.unfavorable_factors],
    ] as const).map(([label, items]) => Array.isArray(items) && items.length > 0 && <section key={label}><h3>{label}</h3>{list(items)}</section>)}
    {report.progression && <section><h3>发展过程</h3><div className="grid gap-4 md:grid-cols-3">
      {([['initial', '初传'], ['middle', '中传'], ['final', '末传']] as const).map(([key, label]) =>
        typeof report.progression?.[key]?.text === 'string' && <div className="inset" key={key}><h4>{label}</h4><p>{report.progression[key].text}</p></div>)}
    </div></section>}
    {Array.isArray(report.uncertainties) && report.uncertainties.length > 0 && <section><h3>尚需留意</h3>
      <ul>{report.uncertainties.map((item, index) => typeof item === 'string' ? <li key={index}>{item}</li> : null)}</ul>
    </section>}
  </div>;
}

export function OwnerReports({ panKey }: { panKey: string }) {
  const [reports, setReports] = useState<Report[]>();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [opened, setOpened] = useState<{ id: number; report?: ReportDocument; error?: string }>();
  async function refresh() {
    setPending(true);
    setError('');
    try {
      const query = new URLSearchParams({ pan_key: panKey, sort: 'report_number', order: 'DESC' });
      const response = await fetch('/api/admin/reports?' + query, { credentials: 'same-origin', cache: 'no-store' });
      if (!response.ok) {
        setReports(undefined);
        setError(response.status === 401 || response.status === 403 ? '需要站点所有者权限。' : '暂时无法读取解盘报告。');
        return;
      }
      const result = await response.json();
      if (!Array.isArray(result.data)) throw new Error();
      setReports(result.data);
    } catch {
      setReports(undefined);
      setError('暂时无法读取解盘报告。');
    } finally {
      setPending(false);
    }
  }
  async function openReport(id: number) {
    if (opened?.id === id) { setOpened(undefined); return; }
    setOpened({ id });
    try {
      const response = await fetch('/api/admin/reports?' + new URLSearchParams({ id: String(id) }),
        { credentials: 'same-origin', cache: 'no-store' });
      if (!response.ok) throw new Error();
      const { data } = await response.json();
      if (data?.pan_key !== panKey) throw new Error();
      const report = readReport(data.report_json);
      setOpened(previous => previous?.id === id ? { id, report } : previous);
    } catch {
      setOpened(previous => previous?.id === id ? { id, error: '暂时无法读取此报告。' } : previous);
    }
  }
  return <section className="panel" aria-label="解盘报告">
    <h2>解盘报告</h2>
    <p>在授权连接器完成解盘归档后，可在此读取本盘报告。</p>
    <button type="button" className="btn btn-outline btn-sm" onClick={refresh} disabled={pending}>{pending ? '正在读取' : '刷新解盘报告'}</button>
    {error && <p role="alert">{error}</p>}
    {reports && (reports.length ? <ol className="mt-3 space-y-3">{reports.map((report, index) => <li key={report.id} className="inset">
      <button type="button" className="btn btn-ghost btn-sm" aria-expanded={opened?.id === report.id}
        onClick={() => { void openReport(report.id); }}>解盘 {report.report_number}</button>
      {index === 0 && <span className="badge badge-warning badge-sm ml-2">最新</span>}
      <p>占问：{report.question}</p>
      {opened?.id === report.id && <>
        {opened.report ? <ReportBody report={opened.report} /> : opened.error ? <p role="alert">{opened.error}</p> : <p role="status">正在读取报告。</p>}
        <a href={`/admin/#/reports/${encodeURIComponent(report.id)}/show`}>查看归档及证据</a>
      </>}
    </li>)}</ol> : <p role="status">本盘尚无已归档报告。</p>)}
  </section>;
}
