'use client';

import Link from 'next/link';
import OperationsInbox from './OperationsInbox';
import { useState, type FormEvent } from 'react';
import { providers, scenarios, type Scenario } from '@/lib/operations/scenarios';

const button = 'rounded-lg border border-emerald-700 px-4 py-2 text-sm hover:bg-emerald-900 disabled:opacity-40';
const card = 'rounded-2xl border border-slate-700 bg-slate-900 p-5';
const field = 'w-full rounded-lg border border-slate-600 bg-slate-950 p-2 text-sm';

export default function OperationsPage() {
  const [scenario, setScenario] = useState<Scenario>('normal');
  const [provider, setProvider] = useState<(typeof providers)[number]>('openai');
  const [token, setToken] = useState('');
  const [review, setReview] = useState('');
  const [pending, setPending] = useState(false);
  const [decisions, setDecisions] = useState<Partial<Record<Scenario, '승인' | '반려'>>>({});
  const sample = scenarios[scenario];

  async function requestReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setReview('');
    try {
      const res = await fetch('/api/operations/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ scenario, provider }),
      });
      const result = await res.json();
      setReview(res.ok ? `${result.model}\n${result.review}` : result.error);
    } catch {
      setReview('운영 API에 연결하지 못했습니다.');
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100">
      <div className="mx-auto max-w-5xl space-y-7">
        <header className="space-y-3">
          <Link href="/" className="text-sm text-emerald-300">← AgriNexus World OS</Link>
          <h1 className="text-3xl font-semibold sm:text-4xl">AgriNexus 운영 콘솔</h1>
          <p className="text-slate-300">시뮬레이션 · 장비 동작과 외부 발송 없이 운영 절차를 검증합니다.</p>
        </header>

        <OperationsInbox />

        <section className="space-y-3" aria-label="시뮬레이션 시나리오">
          <h2 className="text-lg font-semibold">시나리오</h2>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(scenarios) as Scenario[]).map(key => (
              <button key={key} type="button" disabled={pending} aria-pressed={scenario === key}
                className={`${button} ${scenario === key ? 'bg-emerald-900' : ''}`}
                onClick={() => { setScenario(key); setReview(''); }}>
                {scenarios[key].label}
              </button>
            ))}
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section className={card}>
            <h2 className="font-semibold">가상 온실 · 상추</h2>
            <dl className="mt-4 grid grid-cols-3 gap-3">
              <div><dt className="text-sm text-slate-300">온도</dt><dd className="text-2xl">{sample.temperature} °C</dd></div>
              <div><dt className="text-sm text-slate-300">습도</dt><dd className="text-2xl">{sample.humidity}%</dd></div>
              <div><dt className="text-sm text-slate-300">로봇</dt><dd>{sample.robot}</dd></div>
            </dl>
          </section>
          <section className={card}>
            <h2 className="font-semibold">창업자 검토</h2>
            <p className="mt-3 text-sm text-emerald-300">{sample.agent} · {sample.priority}</p>
            <p className="mt-2">{sample.action}</p>
            <div className="mt-4 flex items-center gap-3">
              {(['승인', '반려'] as const).map(decision => (
                <button type="button" key={decision} className={button}
                  onClick={() => setDecisions(old => ({ ...old, [scenario]: decision }))}>{decision}</button>
              ))}
              <span role="status">{decisions[scenario] ?? '검토 대기'}</span>
            </div>
            <p className="mt-3 text-xs text-slate-300">검토 상태는 현재 화면 세션에 기록됩니다.</p>
          </section>
        </div>

        <section className={card}>
          <h2 className="font-semibold">외부 AI 검토</h2>
          <form onSubmit={requestReview} className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <label className="space-y-1">
              <span>모델 제공사</span>
              <select className={field} value={provider} disabled={pending}
                onChange={event => { setProvider(event.target.value as typeof provider); setReview(''); }}>
                {providers.map((id, index) => <option key={id} value={id}>{['OpenAI', 'Google Gemini', 'Anthropic Claude'][index]}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span>운영 토큰</span>
              <input className={field} type="password" value={token} autoComplete="off" required
                onChange={event => setToken(event.target.value)} />
            </label>
            <button className={button} disabled={pending} type="submit">{pending ? '검토 요청 중' : '검토 요청'}</button>
          </form>
          {review && <p role="status" className="mt-4 whitespace-pre-wrap break-words rounded-lg bg-slate-950 p-4">{review}</p>}
        </section>
      </div>
    </main>
  );
}
