'use client';

import { useEffect, useState, type FormEvent } from 'react';
import ResearchSources from './ResearchSources';
import { taskTypes, type Decision, type Task } from '@/lib/operations/inbox';

const endpoint = '/api/operations/inbox';
const button = 'min-h-11 rounded-lg border border-emerald-700 px-4 py-2 text-sm hover:bg-emerald-900 disabled:opacity-40';

export default function OperationsInbox() {
  const [token, setToken] = useState('');
  const [session, setSession] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [status, setStatus] = useState('');
  const [actionStatus, setActionStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [siteId, setSiteId] = useState('kr-demo');

  useEffect(() => {
    if (!session) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    async function sync() {
      try {
        const response = await fetch(endpoint, {
          headers: { Authorization: `Bearer ${session}` },
          cache: 'no-store',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
        });
        if (controller.signal.aborted) return;
        if (response.status === 401) {
          setTasks([]);
          setSession('');
          setStatus('운영 토큰을 확인하세요.');
          return;
        }
        if (!response.ok) throw new Error('Sync failed');
        const data: { tasks: Task[] } = await response.json();
        if (controller.signal.aborted) return;
        setTasks(data.tasks);
        setStatus('연결됨 · 5초마다 동기화');
      } catch {
        if (!controller.signal.aborted) setStatus('동기화 실패 · 다시 연결하는 중');
      }
      if (!controller.signal.aborted) timer = setTimeout(sync, 5000);
    }

    void sync();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [session, refresh]);

  function connect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('연결 중');
    setSession(token);
    setToken('');
  }

  async function submit(method: 'POST' | 'PATCH', payload: object) {
    setBusy(true);
    setActionStatus('');
    try {
      const response = await fetch(endpoint, {
        method,
        headers: { Authorization: `Bearer ${session}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });
      if (response.status === 409) setActionStatus('다른 기록이 이미 저장되어 최신 상태를 불러옵니다.');
      else if (!response.ok) setActionStatus('요청을 처리할 수 없습니다.');
      else setActionStatus(method === 'POST' ? '가상 관측값을 전송했습니다.' : '결정을 저장했습니다.');
    } catch {
      setActionStatus('응답을 받지 못했습니다. 서버에서 최신 상태를 확인합니다.');
    } finally {
      setRefresh(value => value + 1);
      setBusy(false);
    }
  }

  function decide(task: Task, decision: Decision) {
    void submit('PATCH', { eventId: task.eventId, kind: task.kind, decision });
  }

  return (
    <>
    <section id="inbox" className="scroll-mt-6 space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-5">
      <h2 className="text-lg font-semibold">자동 업무함</h2>
      <p className="text-sm text-slate-300">가상 관측을 받으면 기준에 따라 업무를 생성합니다. 같은 서버에 접속한 웹과 휴대폰에서 검토 상태를 공유합니다.</p>
      {session ? (
        <div className="flex flex-wrap gap-2">
          <label className="flex items-center gap-2 text-sm">
            모의 현장
            <select className="min-h-11 rounded-lg border border-slate-600 bg-slate-950 px-2"
              value={siteId} onChange={event => setSiteId(event.target.value)} disabled={busy}>
              <option value="kr-demo">한국</option>
              <option value="eu-demo">유럽</option>
            </select>
          </label>
          <button className={button} disabled={busy} onClick={() => void submit('POST', {
            id: crypto.randomUUID(), siteId, temperature: 32, robotOnline: false,
          })}>고온·통신 장애 모의 전송</button>
          <button className={button} disabled={busy} onClick={() => {
            setSession('');
            setTasks([]);
            setStatus('');
            setActionStatus('');
          }}>연결 해제</button>
        </div>
      ) : (
        <form onSubmit={connect} className="flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 space-y-1">
            <span className="text-sm">운영 토큰</span>
            <input className="min-h-11 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 text-base"
              type="password" autoComplete="off" value={token} onChange={event => setToken(event.target.value)} required />
          </label>
          <button className={button}>업무함 연결</button>
        </form>
      )}
      <p role="status" className="text-sm text-slate-300">{status}</p>
      {actionStatus && <p role="status" className="text-sm text-emerald-300">{actionStatus}</p>}
      {session && tasks.length === 0 && status.startsWith('연결됨') && <p>생성된 업무가 없습니다.</p>}
      {tasks.length > 0 && (
        <ul className="divide-y divide-slate-700">
          {tasks.map(task => (
            <li key={`${task.eventId}:${task.kind}`} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <p className="font-medium">{taskTypes[task.kind].title}</p>
                <p className="text-sm text-slate-300">
                  {task.siteId} · {taskTypes[task.kind].team} · {task.temperature} °C · {task.robotOnline ? '로봇 연결됨' : '로봇 신호 끊김'}
                </p>
                <time className="text-xs text-slate-400" dateTime={task.receivedAt}>
                  {new Date(task.receivedAt).toLocaleString('ko-KR')}
                </time>
              </div>
              {task.decision ? (
                <span className="text-sm text-emerald-300">{task.decision === 'approved' ? '승인됨' : '반려됨'}</span>
              ) : (
                <div className="flex gap-2">
                  <button className={button} disabled={busy} onClick={() => decide(task, 'approved')}>승인</button>
                  <button className={button} disabled={busy} onClick={() => decide(task, 'rejected')}>반려</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
    <ResearchSources key={session ? "connected" : "disconnected"} session={session} />
    </>
  );
}
