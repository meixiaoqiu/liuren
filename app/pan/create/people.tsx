'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { resolvePan, roles, type Inputs, type Person } from './people-input.js';
import { PanResult } from './result.js';
import { evaluateKeJing, evaluateBiFa } from '../../../src/core/index.js';
import { displayPan, displayRules } from './presentation.js';
import { QuestionSidebar } from './question-sidebar.js';
import { OwnerReports } from './owner-reports.js';

const storageKey = 'liuren.pan.inputs.v1';
type Row = Person & { id: number };
type Outcome = { pan?: ReturnType<typeof displayPan>; rules?: ReturnType<typeof displayRules>; error?: string };

export function PanForm({ initial, fromQuery, initialError, initialChart, replay, children, integrated }: {
  initial: Inputs; fromQuery: boolean; initialError: string; initialChart?: Outcome; replay: boolean; children: ReactNode; integrated: boolean;
}) {
  const [datetime, setDatetime] = useState(initial.datetime);
  const [birth, setBirth] = useState(initial.birthDatetime);
  const [gender, setGender] = useState(initial.gender);
  const [rows, setRows] = useState<Row[]>(initial.people.map((person, id) => ({ ...person, id })));
  const [nextId, setNextId] = useState(initial.people.length);

  const [ready, setReady] = useState(false);
  const [remember, setRemember] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>();
  const [capturedInputs, setCapturedInputs] = useState<Inputs | undefined>(!replay && initialChart ? initial : undefined);
  const [calculation, setCalculation] = useState(0);
  const currentCalculation = useRef(0);
  const [reportPanKey, setReportPanKey] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [storageNotice, setStorageNotice] = useState('');
  const [hasStoredInputs, setHasStoredInputs] = useState(false);

  useEffect(() => {
    setReady(true);
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
      if (!saved || typeof saved !== 'object') return;
      setHasStoredInputs(true);
      if (fromQuery || saved.remember !== true) return;
      setRemember(true);
      if (typeof saved.datetime === 'string') setDatetime(saved.datetime);
      if (typeof saved.birthDatetime === 'string') setBirth(saved.birthDatetime);
      if (saved.gender === 'male' || saved.gender === 'female') setGender(saved.gender);
      if (Array.isArray(saved.people)) {
        const restored = (saved.people.slice(0, 10) as Partial<Person>[]).filter(person =>
          person && typeof person.role === 'string' && Object.hasOwn(roles, person.role) &&
          (person.gender === 'male' || person.gender === 'female') && typeof person.birth_datetime === 'string');
        setRows(restored.map((person, id) => ({
          id, role: person.role!, gender: person.gender!, birth_datetime: person.birth_datetime!,
        })));
        setNextId(restored.length);
      }
    } catch {
      // A blocked store or malformed old data must not prevent the form from working.
    }
  }, [fromQuery]);

  function persist(value: Inputs) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...value, remember: true }));
      setHasStoredInputs(true);
      setStorageNotice('');
    } catch {
      setStorageNotice('浏览器未能保存资料。');
    }
  }

  function update(change: Partial<Omit<Inputs, 'people'>> = {}, people = rows) {
    if (change.datetime !== undefined) setDatetime(change.datetime);
    if (change.birthDatetime !== undefined) setBirth(change.birthDatetime);
    if (change.gender !== undefined) setGender(change.gender);
    setRows(people);
    if (remember) persist({ datetime, birthDatetime: birth, gender, ...change, people: people.map(({ role, birth_datetime, gender }) => ({ role, birth_datetime, gender })) });
  }

  function changePerson(id: number, change: Partial<Person>) {
    update({}, rows.map(row => row.id === id ? { ...row, ...change } : row));
  }

  function clearSavedInputs() {
    try {
      localStorage.removeItem(storageKey);
      setRemember(false);
      setHasStoredInputs(false);
      setStorageNotice('已清除此浏览器保存的资料。');
    } catch {
      setStorageNotice('浏览器未能清除已保存资料。');
    }
  }

  const inputs = { datetime, birthDatetime: birth, gender,
    people: rows.map(({ role, birth_datetime, gender }) => ({ role, birth_datetime, gender })) };
  const error = outcome ? outcome.error : initialError;
  const chart = outcome ?? initialChart;
  return <div className="workspace">
    <aside className="panel pan-mobile-edge lg:sticky lg:top-6" aria-label="起课设置">
      <h2>设置起课信息</h2>
      <p className="muted">输入起课时间、出生时间与性别，自动推算年命行年。</p>
      <form method="post" onSubmit={async event => {
        event.preventDefault();
        if (!ready || submitting) return;
        setCapturedInputs(inputs);
        currentCalculation.current += 1;
        setCalculation(currentCalculation.current);
        setReportPanKey(undefined);
        if (location.search) history.replaceState(null, '', location.pathname);
        if (!integrated) {
          const { pan, error } = resolvePan(inputs);
          setOutcome(pan ? { pan: displayPan(pan), rules: displayRules({ kejing: evaluateKeJing(pan), bifa: evaluateBiFa(pan) }) } : { error });
          return;
        }
        setSubmitting(true);
        try {
          const response = await fetch('/api/pan', { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(inputs) });
          setOutcome(await response.json() as Outcome);
        } catch {
          setOutcome({ error: '暂时无法排盘，请稍后重试。' });
        } finally {
          setSubmitting(false);
        }
      }}>
        <label>起课时间<input type="datetime-local" value={datetime} onChange={event => update({ datetime: event.target.value })} required /></label>
        <label>占者出生时间<input type="datetime-local" value={birth} onChange={event => update({ birthDatetime: event.target.value })} required /></label>
        <div className="grid grid-cols-2 gap-3">
          <label>占者性别<select value={gender} onChange={event => update({ gender: event.target.value })}>
            <option value="male">男</option><option value="female">女</option>
          </select></label>
          <p className="self-end pb-1 text-sm leading-6 text-base-content/55">年命、行年将在排盘后自动显示。</p>
        </div>
        <fieldset><legend>相关人物</legend>
          {rows.map(person => <div className="mb-3 rounded-lg border border-base-300/80 bg-base-100 p-3" key={person.id}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-base-content/70">相关人物</span>
              <button type="button" className="btn btn-ghost btn-xs text-base-content/55 hover:text-error" onClick={() => update({}, rows.filter(row => row.id !== person.id))}>移除</button>
            </div>
            <div className="my-2 grid grid-cols-2 gap-3">
              <label>关系<select value={person.role} onChange={event => changePerson(person.id, { role: event.target.value })}>
                {Object.entries(roles).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </select></label>
              <label>性别<select value={person.gender} onChange={event => changePerson(person.id, { gender: event.target.value })}>
                <option value="male">男</option><option value="female">女</option>
              </select></label>
            </div>
            <label>出生时间<input type="datetime-local" value={person.birth_datetime} onChange={event => changePerson(person.id, { birth_datetime: event.target.value })} required /></label>
          </div>)}
          <button type="button" className="btn btn-outline btn-sm w-full" disabled={rows.length >= 10} onClick={() => {
            const hasSpouse = rows.some(row => row.role === 'spouse');
            update({}, [...rows, { id: nextId, role: hasSpouse ? 'other' : 'spouse', birth_datetime: '',
              gender: !hasSpouse && gender === 'male' ? 'female' : 'male' }]);
            setNextId(nextId + 1);
          }}>添加相关人物</button>
        </fieldset>
        <p className="muted">使用北京时间。{integrated ? '起课资料仅提交本站用于本次计算，网址不含本次录入的资料。' : '新排盘在此浏览器计算，网址不含本次录入的资料。'}旧排盘链接可能含有个人资料。</p>
        <label className="remember"><input type="checkbox" checked={remember} onChange={event => {
          const enabled = event.target.checked;
          setRemember(enabled);
          if (enabled) persist(inputs);
          else clearSavedInputs();
        }} />在此浏览器记住人物资料</label>
        {hasStoredInputs && <button type="button" className="secondary" onClick={clearSavedInputs}>清除已保存资料</button>}
        {storageNotice && <p role="status">{storageNotice}</p>}
        <button className="btn btn-primary w-full" type="submit" disabled={!ready || submitting}>{submitting ? '正在排盘' : '立即排盘'}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      {chart?.pan && chart.rules && !submitting && <QuestionSidebar key={calculation}
        chart={{ pan: chart.pan, rules: chart.rules }} capturedInputs={capturedInputs} integrated={integrated}
        onPrepared={panKey => { if (currentCalculation.current === calculation) setReportPanKey(panKey); }} />}
    </aside>
    <div className="min-w-0">
      {outcome?.pan && outcome.rules ? <PanResult pan={outcome.pan} rules={outcome.rules} integrated={integrated} /> : outcome ? <section className="panel empty"><h2>盘面</h2><p>修正录入资料后重新排盘。</p></section> : children}
      {reportPanKey && <OwnerReports key={reportPanKey} panKey={reportPanKey} />}
    </div>
  </div>;
}
