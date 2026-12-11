'use client';

import { useState } from 'react';
import { branches, generals, stems } from '../../../src/core/correspondences.js';
import type { Inputs } from './people-input.js';
import type { displayPan, displayRules } from './presentation.js';

type Chart = { pan: ReturnType<typeof displayPan>; rules: ReturnType<typeof displayRules> };
const seconds = (value: string) => value.replace('T', ' ') + ':00';

export function QuestionSidebar({ chart, capturedInputs, integrated, onPrepared }: {
  chart: Chart; capturedInputs?: Inputs; integrated: boolean; onPrepared(panKey: string): void;
}) {
  const [question, setQuestion] = useState('');
  const [status, setStatus] = useState('');
  const [prepared, setPrepared] = useState('');
  const [pending, setPending] = useState(false);
  const [signIn, setSignIn] = useState(false);
  const { pan, rules } = chart;
  async function copy(text: string) {
    setPrepared(text);
    try {
      await navigator.clipboard.writeText(text);
      setStatus('已复制');
    } catch {
      setStatus('复制失败，请手动复制下方文字。');
    }
  }
  function copyChart() {
    if (!question.trim()) { setStatus('请输入本次占问'); return; }
    const transfers = [pan.sanchuan0, pan.sanchuan1, pan.sanchuan2].map(branch => branches[branch]).join('、');
    const lessons = Array.from({ length: 4 }, (_, index) => {
      const lower = pan.sike[index * 2];
      const upper = pan.sike[index * 2 + 1];
      return (index === 0 ? stems[lower] : branches[lower]) + '上' + branches[upper];
    }).join('、');
    const board = pan.tianpan.map((upper, ground) => branches[ground] + '上' + branches[upper] + '乘' + generals[pan.tianjiang[ground]]).join('、');
    void copy(['本次占问：' + question, '北京时间：' + pan.calculationTime, '四柱：' + pan.sizhu,
      '月将：' + branches[pan.yuejiang], '三传：' + transfers, '四课：' + lessons, '天地盘与天将：' + board,
      '课经：' + (rules.matches.map(hit => hit.name).join('、') || '无命中'),
      '毕法：' + (rules.bifa.map(hit => hit.name).join('、') || '无命中')].join('\n'));
  }
  async function prepareRequest() {
    if (!capturedInputs || pending) return;
    if (!question.trim()) { setStatus('请输入本次占问'); return; }
    setPending(true);
    setStatus('正在准备');
    try {
      const response = await fetch('/api/admin/analysis-capture', { method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
          datetime: pan.calculationTime, question,
          querent: { birth_datetime: seconds(capturedInputs.birthDatetime), gender: capturedInputs.gender },
          others: capturedInputs.people.map(person => ({ ...person, birth_datetime: seconds(person.birth_datetime) })),
        }),
      });
      if (response.status === 401 || response.status === 403) {
        setSignIn(response.status === 401);
        setStatus('需要所有者权限；仍可复制盘面及占问文字。');
        return;
      }
      if (!response.ok) throw new Error();
      const { data } = await response.json();
      if (data?.question !== question || !/^pan_v1_[a-f0-9]{16}$/.test(data?.pan_key) || !/^[a-f0-9]{64}$/.test(data?.snapshot_key)) throw new Error();
      onPrepared(data.pan_key);
      await copy('请通过六壬连接器读取此分析快照。\n' + JSON.stringify({
        pan_key: data.pan_key, snapshot_key: data.snapshot_key, question,
      }, null, 2));
    } catch {
      setStatus('无法准备解盘请求，请核对输入后重试。');
    } finally {
      setPending(false);
    }
  }
  return <section className="pan-sidebar-extension mt-6 space-y-3 border-t border-base-content/10 pt-6" aria-label="本次占问">
    <h3>本次占问</h3>
    <label><span className="sr-only">本次占问</span><textarea rows={3} className="textarea textarea-bordered w-full" value={question}
      disabled={pending} placeholder="例如：接下来两小时走势如何？" onChange={event => { setQuestion(event.target.value); setPrepared(''); setStatus(''); }} /></label>
    <button type="button" className="btn btn-primary w-full" onClick={copyChart} disabled={pending}>复制盘面及占问</button>
    {integrated && capturedInputs && <button type="button" className="btn btn-outline w-full" onClick={prepareRequest} disabled={pending}>生成解盘请求令牌</button>}
    {signIn && <a href="/signin-with-chatgpt?return_to=%2Fpan%2Fcreate">所有者登录</a>}
    <p className="min-h-5 text-sm" role="status">{status}</p>
    {prepared && <textarea className="textarea textarea-bordered w-full" aria-label="可手动复制的解盘信息" readOnly rows={4} value={prepared} />}
  </section>;
}
