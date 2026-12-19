import { useState } from 'react';
import { Plus, Trash2, Search } from 'lucide-react';

const TOPICS = ['All', 'Graphs', 'Trees', 'Sorting', 'Dynamic Programming', 'Arrays', 'Strings'];
const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];
const STATUS_NEXT = { Todo: 'Review', Review: 'Solved', Solved: 'Todo' };

export default function ProblemTracker({ problems, storageMode, onCreate, onCycleStatus, onDelete, filters, setFilters }) {
  const [form, setForm] = useState({
    title: '',
    topic: 'Graphs',
    difficulty: 'Medium',
    platform: 'LeetCode',
    status: 'Solved',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleAdd(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSubmitting(true);
    try {
      await onCreate(form);
      setForm({ ...form, title: '', notes: '' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Add problem bar */}
      <form onSubmit={handleAdd} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Log Solved / Review Problem</h3>
          <span className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-400">
            store: {storageMode}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Problem title (e.g. House Robber)"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 lg:col-span-2 focus:border-emerald-500 focus:outline-none"
          />
          <select
            value={form.topic}
            onChange={(e) => setForm({ ...form, topic: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100"
          >
            {TOPICS.filter((t) => t !== 'All').map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <select
            value={form.difficulty}
            onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100"
          >
            {DIFFICULTIES.filter((d) => d !== 'All').map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <input
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Key pattern / takeaway"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Entry
          </button>
        </div>
      </form>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            placeholder="Filter by title or pattern..."
            className="w-56 rounded-lg border border-slate-700 bg-slate-900 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <select
          value={filters.topic}
          onChange={(e) => setFilters({ ...filters, topic: e.target.value })}
          className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100"
        >
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              Topic: {t}
            </option>
          ))}
        </select>
        <select
          value={filters.difficulty}
          onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
          className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100"
        >
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              Difficulty: {d}
            </option>
          ))}
        </select>
      </div>

      {/* Problem cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {problems.map((p) => {
          const diffCls =
            p.difficulty === 'Easy'
              ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30'
              : p.difficulty === 'Medium'
                ? 'text-amber-300 bg-amber-500/15 border-amber-500/30'
                : 'text-rose-300 bg-rose-500/15 border-rose-500/30';
          const statusCls =
            p.status === 'Solved'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : p.status === 'Review'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : 'bg-slate-800 text-slate-300 border-slate-700';
          return (
            <div key={p.id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold text-white">{p.title}</h4>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className={`rounded-full border px-2 py-0.5 font-medium ${diffCls}`}>{p.difficulty}</span>
                      <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-slate-300">{p.topic}</span>
                      {p.platform && <span className="font-mono text-slate-400">{p.platform}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onCycleStatus(p.id, STATUS_NEXT[p.status] || 'Solved')}
                      title="Click to cycle status"
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${statusCls}`}
                    >
                      {p.status}
                    </button>
                    <button
                      onClick={() => onDelete(p.id)}
                      aria-label={`Delete ${p.title}`}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {p.notes && <p className="mt-2.5 text-xs text-slate-300">{p.notes}</p>}
              </div>
              {p.complexity && <div className="font-mono text-[11px] text-slate-400">{p.complexity}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
