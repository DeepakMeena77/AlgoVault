import { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, SkipBack, SkipForward, Shuffle } from 'lucide-react';
import {
  SORT_PSEUDOCODE,
  generateBubbleSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
} from '../algorithms/sorting.js';
import { SAMPLE_GRAPH, generateGraphSteps } from '../algorithms/graphs.js';
import { SAMPLE_BST, flattenTree, generateTreeSteps } from '../algorithms/trees.js';
import { generateKnapsackSteps, generateLcsSteps } from '../algorithms/dp.js';

const DEFAULT_ARRAY = [48, 18, 72, 29, 64, 12, 85, 37, 55, 22];

export default function AlgorithmVisualizer() {
  const [category, setCategory] = useState('sorting');
  const [sortAlgo, setSortAlgo] = useState('quick');
  const [sortInput, setSortInput] = useState(DEFAULT_ARRAY);
  const [graphAlgo, setGraphAlgo] = useState('dijkstra');
  const [treeAlgo, setTreeAlgo] = useState('inorder');
  const [dpAlgo, setDpAlgo] = useState('knapsack');

  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(320);

  const { steps, meta } = useMemo(() => {
    if (category === 'sorting') {
      const fn =
        sortAlgo === 'bubble'
          ? generateBubbleSortSteps
          : sortAlgo === 'merge'
            ? generateMergeSortSteps
            : generateQuickSortSteps;
      return { steps: fn(sortInput), meta: { pseudocode: SORT_PSEUDOCODE[sortAlgo] } };
    }
    if (category === 'graphs') {
      return { steps: generateGraphSteps(graphAlgo, 'A'), meta: {} };
    }
    if (category === 'trees') {
      return { steps: generateTreeSteps(treeAlgo), meta: flattenTree(SAMPLE_BST) };
    }
    if (dpAlgo === 'lcs') {
      const res = generateLcsSteps('ALGO', 'VAULT');
      return { steps: res.steps, meta: { a: res.a, b: res.b } };
    }
    const res = generateKnapsackSteps([1, 3, 4, 5], [15, 20, 30, 50], 7);
    return { steps: res.steps, meta: { weights: res.weights, values: res.values } };
  }, [category, sortAlgo, sortInput, graphAlgo, treeAlgo, dpAlgo]);

  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const current = steps[safeIdx] || {};

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [category, sortAlgo, sortInput, graphAlgo, treeAlgo, dpAlgo]);

  useEffect(() => {
    if (!playing) return undefined;
    if (safeIdx >= steps.length - 1) {
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, speedMs);
    return () => clearTimeout(timer);
  }, [playing, safeIdx, steps.length, speedMs]);

  function randomizeArray() {
    const next = Array.from({ length: 10 }, () => Math.floor(Math.random() * 82) + 12);
    setSortInput(next);
  }

  return (
    <div className="space-y-5">
      {/* Category & Algorithm Picker + Playback Controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            ['sorting', 'Sorting'],
            ['graphs', 'Graphs'],
            ['trees', 'Trees (BST)'],
            ['dp', 'Dynamic Programming'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setCategory(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                category === id
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
              }`}
            >
              {label}
            </button>
          ))}

          <span className="mx-1 hidden h-5 w-px bg-slate-700 sm:inline-block" />

          {category === 'sorting' && (
            <>
              <select
                value={sortAlgo}
                onChange={(e) => setSortAlgo(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
              >
                <option value="quick">Quick Sort</option>
                <option value="merge">Merge Sort</option>
                <option value="bubble">Bubble Sort</option>
              </select>
              <button
                onClick={randomizeArray}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 hover:border-emerald-500"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Shuffle
              </button>
            </>
          )}

          {category === 'graphs' && (
            <select
              value={graphAlgo}
              onChange={(e) => setGraphAlgo(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            >
              <option value="dijkstra">Dijkstra Shortest Path</option>
              <option value="bfs">Breadth-First Search (BFS)</option>
              <option value="dfs">Depth-First Search (DFS)</option>
            </select>
          )}

          {category === 'trees' && (
            <select
              value={treeAlgo}
              onChange={(e) => setTreeAlgo(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            >
              <option value="inorder">Inorder Traversal</option>
              <option value="preorder">Preorder Traversal</option>
              <option value="postorder">Postorder Traversal</option>
              <option value="levelorder">Level-Order (BFS)</option>
            </select>
          )}

          {category === 'dp' && (
            <select
              value={dpAlgo}
              onChange={(e) => setDpAlgo(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            >
              <option value="knapsack">0/1 Knapsack</option>
              <option value="lcs">Longest Common Subsequence (LCS)</option>
            </select>
          )}
        </div>

        {/* Transport controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            aria-label="Previous step"
            className="rounded-lg border border-slate-700 bg-slate-950 p-1.5 text-slate-200 hover:border-slate-500"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              if (safeIdx >= steps.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-300"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.min(steps.length - 1, i + 1));
            }}
            aria-label="Next step"
            className="rounded-lg border border-slate-700 bg-slate-950 p-1.5 text-slate-200 hover:border-slate-500"
          >
            <SkipForward className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            aria-label="Reset animation"
            className="rounded-lg border border-slate-700 bg-slate-950 p-1.5 text-slate-200 hover:border-slate-500"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <label className="ml-2 flex items-center gap-2 text-xs text-slate-400">
            Speed
            <input
              type="range"
              min="80"
              max="750"
              step="40"
              value={830 - speedMs}
              onChange={(e) => setSpeedMs(830 - Number(e.target.value))}
              className="w-20 accent-emerald-400"
            />
          </label>
          <span className="font-mono text-xs text-slate-400">
            {safeIdx + 1}/{steps.length}
          </span>
        </div>
      </div>

      {/* Step narrative banner */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5 font-mono text-xs text-emerald-300">
        {current.message || 'Ready'}
      </div>

      {/* Visualization Canvas */}
      {category === 'sorting' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
              <span>
                Comparisons: <strong className="font-mono text-white">{current.comparisons ?? 0}</strong> · Writes/Swaps:{' '}
                <strong className="font-mono text-white">{current.swaps ?? 0}</strong>
              </span>
              <div className="flex gap-3">
                <span className="text-amber-300">■ Compare</span>
                <span className="text-rose-400">■ Swap/Write</span>
                <span className="text-emerald-400">■ Sorted</span>
              </div>
            </div>
            <div className="flex h-64 items-end gap-2 rounded-xl border border-slate-800/80 bg-slate-950/70 p-4">
              {(current.array || []).map((val, idx) => {
                const isSorted = current.sorted?.includes(idx);
                const isSwapped = current.swapped?.includes(idx);
                const isComparing = current.comparing?.includes(idx);
                const isPivot = current.pivot === idx;
                let barCls = 'bg-cyan-500/80 border-cyan-400/50';
                if (isSorted) barCls = 'bg-emerald-500 border-emerald-300';
                if (isComparing) barCls = 'bg-amber-400 border-amber-200';
                if (isSwapped) barCls = 'bg-rose-500 border-rose-300';
                if (isPivot && !isSorted) barCls = 'bg-violet-500 border-violet-300';
                return (
                  <div key={idx} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="font-mono text-[11px] text-slate-300">{val}</span>
                    <div
                      style={{ height: `${Math.max(14, val * 2.1)}px` }}
                      className={`w-full rounded-t-md border-t transition-all duration-200 ${barCls}`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Pseudocode Trace</h4>
            <div className="space-y-1 font-mono text-xs">
              {(meta.pseudocode || []).map((lineText, idx) => (
                <div
                  key={idx}
                  className={`rounded px-2.5 py-1.5 ${
                    current.line === idx ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400'
                  }`}
                >
                  {lineText}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {category === 'graphs' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2">
            <svg viewBox="0 0 560 240" className="h-64 w-full rounded-xl border border-slate-800 bg-slate-950/80">
              {SAMPLE_GRAPH.edges.map((e) => {
                const a = SAMPLE_GRAPH.nodes.find((n) => n.id === e.from);
                const b = SAMPLE_GRAPH.nodes.find((n) => n.id === e.to);
                const isActive =
                  current.activeEdge &&
                  ((current.activeEdge[0] === e.from && current.activeEdge[1] === e.to) ||
                    (current.activeEdge[1] === e.from && current.activeEdge[0] === e.to));
                return (
                  <g key={`${e.from}-${e.to}`}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={isActive ? '#34d399' : '#334155'}
                      strokeWidth={isActive ? 3.5 : 2}
                    />
                    <text
                      x={(a.x + b.x) / 2}
                      y={(a.y + b.y) / 2 - 6}
                      textAnchor="middle"
                      className="fill-slate-400 font-mono text-[11px]"
                    >
                      {e.w}
                    </text>
                  </g>
                );
              })}
              {SAMPLE_GRAPH.nodes.map((n) => {
                const active = current.activeNode === n.id;
                const visited = current.visited?.includes(n.id);
                const inFrontier = current.frontier?.includes(n.id);
                let fill = '#0f172a';
                let stroke = '#475569';
                if (visited) {
                  fill = '#065f46';
                  stroke = '#34d399';
                }
                if (inFrontier) {
                  fill = '#78350f';
                  stroke = '#fbbf24';
                }
                if (active) {
                  fill = '#0e7490';
                  stroke = '#22d3ee';
                }
                return (
                  <g key={n.id}>
                    <circle cx={n.x} cy={n.y} r="22" fill={fill} stroke={stroke} strokeWidth="2.5" />
                    <text x={n.x} y={n.y + 4} textAnchor="middle" className="fill-white font-mono text-sm font-bold">
                      {n.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Traversal / Settled Order</h4>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(current.order || []).map((id, i) => (
                  <span key={`${id}-${i}`} className="rounded-md bg-emerald-500/20 px-2.5 py-1 font-mono text-xs text-emerald-300">
                    {id}
                  </span>
                ))}
              </div>
            </div>
            {current.distances && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Shortest Distances from A</h4>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {Object.entries(current.distances).map(([k, v]) => (
                    <div key={k} className="rounded-lg border border-slate-800 bg-slate-950 p-2 text-center font-mono text-xs">
                      <div className="text-slate-400">{k}</div>
                      <div className="font-semibold text-cyan-300">{v === Infinity ? '∞' : v}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {category === 'trees' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2">
            <svg viewBox="0 0 560 230" className="h-64 w-full rounded-xl border border-slate-800 bg-slate-950/80">
              {(meta.edges || []).map((e) => (
                <line key={`${e.from}-${e.to}`} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke="#334155" strokeWidth="2.2" />
              ))}
              {(meta.nodes || []).map((n) => {
                const isActive = current.active === n.val;
                const isVisited = current.visited?.includes(n.val);
                return (
                  <g key={n.val}>
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r="20"
                      fill={isActive ? '#0e7490' : isVisited ? '#065f46' : '#0f172a'}
                      stroke={isActive ? '#22d3ee' : isVisited ? '#34d399' : '#475569'}
                      strokeWidth="2.5"
                    />
                    <text x={n.x} y={n.y + 4} textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                      {n.val}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Output Sequence</h4>
            <div className="mt-3 flex flex-wrap gap-2">
              {(current.visited || []).map((val) => (
                <span key={val} className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 font-mono text-xs text-emerald-300">
                  {val}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {category === 'dp' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 overflow-x-auto">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              {dpAlgo === 'knapsack'
                ? '0/1 Knapsack — Weights: [1, 3, 4, 5], Values: [15, 20, 30, 50], Capacity: 7'
                : `Longest Common Subsequence — "${meta.a}" vs "${meta.b}"`}
            </span>
            <div className="flex gap-3">
              <span className="text-cyan-300">■ Active Cell</span>
              <span className="text-amber-300">■ Dependency</span>
              <span className="text-emerald-300">■ Backtrack Choice</span>
            </div>
          </div>
          <table className="border-collapse font-mono text-xs">
            <tbody>
              {(current.table || []).map((row, r) => (
                <tr key={r}>
                  <td className="px-2.5 py-1.5 text-slate-500">
                    {r === 0 ? '∅' : dpAlgo === 'knapsack' ? `i=${r} (w=${meta.weights[r - 1]})` : meta.a[r - 1]}
                  </td>
                  {row.map((cell, c) => {
                    const isActive = current.activeCell?.[0] === r && current.activeCell?.[1] === c;
                    const isDep = current.deps?.some(([dr, dc]) => dr === r && dc === c);
                    const isBack = current.backtrack?.some(([br, bc]) => br === r && bc === c);
                    let cls = 'border-slate-800 bg-slate-950 text-slate-300';
                    if (isDep) cls = 'border-amber-400/70 bg-amber-500/20 text-amber-200';
                    if (isBack) cls = 'border-emerald-400 bg-emerald-500/25 text-emerald-200 font-bold';
                    if (isActive) cls = 'border-cyan-400 bg-cyan-500/25 text-cyan-200 font-bold';
                    return (
                      <td key={c} className={`min-w-[40px] border px-3 py-2 text-center transition ${cls}`}>
                        {cell}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
