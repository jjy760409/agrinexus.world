'use client';

import { useState } from 'react';
import ResearchStatistics from './ResearchStatistics';
import { researchTopics, specialistAgents, type ResearchItem, type Topic } from '@/lib/operations/research';

export default function ResearchSources({ session }: { session: string }) {
  const [topic, setTopic] = useState<Topic>('farm');
  const [items, setItems] = useState<ResearchItem[]>([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<ResearchItem | null>(null);
  const agent = specialistAgents[topic];

  async function search() {
    setBusy(true);
    setStatus('Crossref 검색 중');
    setItems([]);
    setSelected(null);
    try {
      const response = await fetch(`/api/operations/research?topic=${topic}`, {
        headers: { Authorization: `Bearer ${session}` },
        signal: AbortSignal.timeout(13000),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatus(data.error);
        return;
      }
      setItems(data.items);
      setStatus(data.items.length ? 'Crossref 연구 검색 결과' : '검색 결과가 없습니다.');
    } catch {
      setStatus('검색에 연결하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-5">
      <h2 className="text-lg font-semibold">글로벌 기술 조사</h2>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-sm">
          조사 분야
          <select className="min-h-11 rounded-lg border border-slate-600 bg-slate-950 px-2" value={topic}
            disabled={busy} onChange={event => {
              setTopic(event.target.value as Topic);
              setItems([]);
              setSelected(null);
              setStatus('');
            }}>
            {(Object.keys(researchTopics) as Topic[]).map(id => (
              <option value={id} key={id}>{researchTopics[id].label}</option>
            ))}
          </select>
        </label>
        <button className="min-h-11 rounded-lg border border-emerald-700 px-4 text-sm disabled:opacity-40"
          disabled={!session || busy} onClick={() => void search()}>논문 검색</button>
      </div>
      {!session && <p className="text-sm text-slate-300">논문 검색은 업무함에 연결하면 사용할 수 있습니다.</p>}
      <p className="text-sm text-slate-300">연구 제목과 원문 링크를 확인한 뒤 실제 도입 전 이용 허락과 현장 적용 조건을 검토하세요.</p>
      <p role="status" className="text-sm text-slate-300">{status}</p>
      {items.length > 0 && <ul className="space-y-2">
        {items.map(item => (
          <li className="flex flex-wrap items-center gap-2" key={item.url}>
            <a className="text-sm text-emerald-300 underline" href={item.url}>{item.title}</a>
            <button className="min-h-11 rounded-lg border border-slate-600 px-3 text-sm"
              aria-pressed={selected?.url === item.url} onClick={() => setSelected(item)}>검토</button>
          </li>
        ))}
      </ul>}
      {selected && (
        <div aria-live="polite" className="space-y-2 rounded-xl border border-slate-700 p-4">
          <h3 className="font-semibold">{agent.name} · 검토안</h3>
          <p className="text-sm">{selected.title}</p>
          <p className="text-sm text-slate-300">제목 확인 단계 · 규칙 기반 검토 항목</p>
          <ul className="list-disc space-y-1 pl-5 text-sm">{agent.evidence.map(item => <li key={item}>{item}</li>)}</ul>
          <p className="text-sm">파일럿 제안 · {agent.pilot}</p>
        </div>
      )}
      <h3 className="text-sm font-semibold">공식 자료와 적용 후보</h3>
      <ul className="space-y-2">
        {researchTopics[topic].sources.map(source => (
          <li key={source.url}><a className="text-emerald-300 underline" href={source.url}>{source.title}</a>
            <p className="text-sm text-slate-300">{source.use}</p></li>
        ))}
      </ul>
      <ResearchStatistics session={session} />
    </section>
  );
}
