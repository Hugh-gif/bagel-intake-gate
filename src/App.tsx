import { useState } from 'react';
import {
  PARQ_QUESTIONS,
  getClausesByMode,
  type ServiceMode,
} from './core';

export function App() {
  const [mode, setMode] = useState<ServiceMode>('offline_1v1');
  const clauses = getClausesByMode(mode);

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
        <header className="space-y-2">
          <p className="text-xs font-medium tracking-widest text-amber-400 uppercase">
            bagel-intake-gate · v0.1.0-p0
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            姜贝果 · 私教课前评估与说明
          </h1>
          <p className="text-sm text-slate-400">
            纯前端本地内存基线壳层已就绪（{PARQ_QUESTIONS.length} 项 PAR-Q+ 临床筛查规则与{' '}
            {clauses.length} 条动态服务边界条款已挂载）。
          </p>
        </header>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setMode('offline_1v1')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              mode === 'offline_1v1'
                ? 'bg-amber-400 text-slate-950'
                : 'border border-slate-700 text-slate-300'
            }`}
          >
            线下一对一私教
          </button>
          <button
            type="button"
            onClick={() => setMode('online_monthly')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              mode === 'online_monthly'
                ? 'bg-amber-400 text-slate-950'
                : 'border border-slate-700 text-slate-300'
            }`}
          >
            线上定制包月
          </button>
        </div>

        <section className="space-y-2 text-sm text-slate-300">
          {clauses.map((clause) => (
            <div
              key={clause.id}
              className="rounded-lg border border-slate-800 bg-slate-950/60 px-4 py-3"
            >
              <span className="font-medium text-slate-100">{clause.title}</span>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}

export default App;
