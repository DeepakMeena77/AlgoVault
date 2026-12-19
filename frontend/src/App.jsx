import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Cpu, ListChecks } from 'lucide-react';
import LeetCodeDashboard from './components/LeetCodeDashboard.jsx';
import AlgorithmVisualizer from './components/AlgorithmVisualizer.jsx';
import ProblemTracker from './components/ProblemTracker.jsx';

export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [problems, setProblems] = useState([]);
  const [storageMode, setStorageMode] = useState('json');
  const [filters, setFilters] = useState({ q: '', topic: 'All', difficulty: 'All' });

  const loadProfile = useCallback(async (username = 'Deepakmeena011') => {
    setLoadingProfile(true);
    try {
      const res = await fetch(`/api/leetcode/${encodeURIComponent(username)}`);
      if (res.ok) {
        setProfile(await res.json());
      }
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  const loadProblems = useCallback(async () => {
    const qs = new URLSearchParams();
    if (filters.q) qs.set('q', filters.q);
    if (filters.topic !== 'All') qs.set('topic', filters.topic);
    if (filters.difficulty !== 'All') qs.set('difficulty', filters.difficulty);
    const res = await fetch(`/api/problems?${qs.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setProblems(data.items || []);
      setStorageMode(data.storage || 'json');
    }
  }, [filters]);

  useEffect(() => {
    loadProfile('Deepakmeena011');
  }, [loadProfile]);

  useEffect(() => {
    loadProblems();
  }, [loadProblems]);

  async function handleCreateProblem(form) {
    const res = await fetch('/api/problems', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) await loadProblems();
  }

  async function handleCycleStatus(id, nextStatus) {
    const res = await fetch(`/api/problems/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) await loadProblems();
  }

  async function handleDeleteProblem(id) {
    const res = await fetch(`/api/problems/${id}`, { method: 'DELETE' });
    if (res.ok) await loadProblems();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 font-mono text-sm font-bold text-slate-950">
                AV
              </div>
              <h1 className="text-lg font-bold tracking-tight text-white">AlgoVault</h1>
              <span className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-400">
                DSA Tracker & Visualizer
              </span>
            </div>
          </div>

          <nav className="flex flex-wrap gap-1.5">
            {[
              ['dashboard', 'LeetCode Analytics', BarChart3],
              ['visualizer', 'Algorithm Visualizer', Cpu],
              ['vault', 'Problem Vault', ListChecks],
            ].map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  tab === id
                    ? 'bg-emerald-500 text-slate-950'
                    : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {tab === 'dashboard' && (
          <LeetCodeDashboard profile={profile} loading={loadingProfile} onLoadUser={loadProfile} />
        )}
        {tab === 'visualizer' && <AlgorithmVisualizer />}
        {tab === 'vault' && (
          <ProblemTracker
            problems={problems}
            storageMode={storageMode}
            onCreate={handleCreateProblem}
            onCycleStatus={handleCycleStatus}
            onDelete={handleDeleteProblem}
            filters={filters}
            setFilters={setFilters}
          />
        )}
      </main>
    </div>
  );
}
