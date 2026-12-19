import { Flame, CalendarCheck2, Trophy, RefreshCw, Search } from 'lucide-react';
import { useState } from 'react';

function cellColor(count) {
  if (!count) return 'bg-slate-800/80 border-slate-800';
  if (count === 1) return 'bg-emerald-900/90 border-emerald-800';
  if (count === 2) return 'bg-emerald-700 border-emerald-600';
  if (count <= 4) return 'bg-emerald-500 border-emerald-400';
  return 'bg-emerald-400 border-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.45)]';
}

export default function LeetCodeDashboard({ profile, loading, onLoadUser }) {
  const [handleInput, setHandleInput] = useState(profile?.username || 'Deepakmeena011');

  const counts = profile?.difficultyCounts || { All: 0, Easy: 0, Medium: 0, Hard: 0 };
  const total = Math.max(1, counts.All);
  const maxTag = Math.max(1, ...(profile?.topTags || []).map((t) => t.problemsSolved));

  const weeks = [];
  const heatmap = profile?.heatmap || [];
  for (let i = 0; i < heatmap.length; i += 7) {
    weeks.push(heatmap.slice(i, i + 7));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (handleInput.trim()) onLoadUser(handleInput.trim());
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-white">
              LeetCode Live Analytics · <span className="font-mono text-emerald-400">@{profile?.username || 'Deepakmeena011'}</span>
            </h2>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                profile?.source === 'live-graphql'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
              }`}
            >
              {profile?.source === 'live-graphql' ? 'Live GraphQL' : 'Cached Snapshot'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Synced directly from LeetCode public GraphQL API by difficulty, topic tags, and 20-week submission calendar.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              value={handleInput}
              onChange={(e) => setHandleInput(e.target.value)}
              placeholder="LeetCode username"
              className="w-44 rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sync
          </button>
        </form>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Solved</span>
            <Trophy className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-white">{counts.All}</div>
          <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-slate-800">
            <div style={{ width: `${(counts.Easy / total) * 100}%` }} className="bg-emerald-400" title={`Easy: ${counts.Easy}`} />
            <div style={{ width: `${(counts.Medium / total) * 100}%` }} className="bg-amber-400" title={`Medium: ${counts.Medium}`} />
            <div style={{ width: `${(counts.Hard / total) * 100}%` }} className="bg-rose-500" title={`Hard: ${counts.Hard}`} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Max / Current Streak</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-amber-300">
            {profile?.streak ?? 0} <span className="text-sm font-normal text-slate-400">days</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">Verified via LeetCode calendar</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Active Days</span>
            <CalendarCheck2 className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-cyan-300">{profile?.totalActiveDays ?? 0}</div>
          <p className="mt-2 text-xs text-slate-400">Consistent daily practice</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="text-xs text-slate-400">Difficulty Breakdown</div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-emerald-300">Easy</span>
              <span className="font-mono font-semibold text-white">{counts.Easy}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-amber-300">Medium</span>
              <span className="font-mono font-semibold text-white">{counts.Medium}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-rose-400">Hard</span>
              <span className="font-mono font-semibold text-white">{counts.Hard}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Heatmap + Topic Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">20-Week Streak Heatmap</h3>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span>Less</span>
              <span className="h-3 w-3 rounded-sm bg-slate-800" />
              <span className="h-3 w-3 rounded-sm bg-emerald-900" />
              <span className="h-3 w-3 rounded-sm bg-emerald-700" />
              <span className="h-3 w-3 rounded-sm bg-emerald-500" />
              <span className="h-3 w-3 rounded-sm bg-emerald-400" />
              <span>More</span>
            </div>
          </div>
          <div className="overflow-x-auto pb-1">
            <div className="inline-flex gap-1.5">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1.5">
                  {week.map((day) => (
                    <div
                      key={day.date}
                      title={`${day.date}: ${day.count} submission${day.count === 1 ? '' : 's'}`}
                      className={`h-3.5 w-3.5 rounded-[3px] border transition-transform hover:scale-125 ${cellColor(day.count)}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold text-white">Top Topic Tags</h3>
          <div className="space-y-2.5">
            {(profile?.topTags || []).slice(0, 8).map((tag) => (
              <div key={tag.tagName}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-300">{tag.tagName}</span>
                  <span className="font-mono text-emerald-300">{tag.problemsSolved}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                  <div
                    style={{ width: `${(tag.problemsSolved / maxTag) * 100}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
