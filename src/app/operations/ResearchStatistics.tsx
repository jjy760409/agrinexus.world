'use client';

import { useState } from 'react';
import { indicators, type Statistic } from '@/lib/operations/research';

export default function ResearchStatistics({ session }: { session: string }) {
  const [indicator, setIndicator] = useState<keyof typeof indicators>('economy');
  const [rows, setRows] = useState<Statistic[]>([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const metric = indicators[indicator];

  async function load() {
    setBusy(true);
    setRows([]);
    setStatus('통계 조회 중');
    try {
      const response = await fetch(`/api/operations/statistics?indicator=${indicator}`, {
        headers: { Authorization: `Bearer ${session}` }, signal: AbortSignal.timeout(13000),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatus(data.error);
        return;
      }
      setRows(data.rows);
      setStatus(data.rows.length ? '국가마다 최신 관측 연도가 다를 수 있습니다.' : '공개 관측값이 없습니다.');
    } catch {
      setStatus('통계 조회에 연결하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 border-t border-slate-700 pt-4">
      <h3 className="font-semibold">국가별 농업 통계</h3>
      <div className="flex flex-wrap items-center gap-2">
        <label className="space-y-1 text-sm">
          <span>통계 지표</span>
          <select className="block min-h-11 max-w-full rounded-lg border border-slate-600 bg-slate-950 px-2"
            value={indicator} disabled={busy} onChange={event => {
              setIndicator(event.target.value as keyof typeof indicators);
              setRows([]);
              setStatus('');
            }}>
            {(Object.keys(indicators) as (keyof typeof indicators)[]).map(key => (
              <option key={key} value={key}>{indicators[key].label}</option>
            ))}
          </select>
        </label>
        <button className="min-h-11 self-end rounded-lg border border-emerald-700 px-4 text-sm disabled:opacity-40"
          disabled={!session || busy} onClick={() => void load()}>통계 조회</button>
      </div>
      <p className="text-sm text-slate-300">{metric.scope}</p>
      <a className="text-sm text-emerald-300 underline" href={`https://data.worldbank.org/indicator/${metric.id}`}>World Bank 지표 원문</a>
      <p role="status" className="text-sm text-slate-300">{status}</p>
      {rows.length > 0 && (
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{metric.label}의 국가별 최신 관측값</caption>
          <thead><tr><th scope="col">국가</th><th scope="col">연도</th><th scope="col">값 ({metric.unit})</th></tr></thead>
          <tbody>{rows.map(row => (
            <tr className="border-t border-slate-700" key={row.code}>
              <th scope="row" className="py-2 font-normal">{row.country}</th>
              <td>{row.year}</td>
              <td>{row.value.toLocaleString('ko-KR', { maximumFractionDigits: 2 })}</td>
            </tr>
          ))}</tbody>
        </table>
      )}
    </div>
  );
}
