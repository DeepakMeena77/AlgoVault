import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import mongoose from 'mongoose';

const DEFAULT_PROBLEMS = [
  {
    id: 'prob-1',
    title: 'Binary Tree Level Order Traversal',
    topic: 'Trees',
    difficulty: 'Medium',
    platform: 'LeetCode #102',
    status: 'Solved',
    complexity: 'O(N) time · O(W) space',
    notes: 'Use a FIFO queue tracking level size at each BFS wave.',
    solvedAt: '2026-12-10',
  },
  {
    id: 'prob-2',
    title: 'Network Delay Time (Dijkstra)',
    topic: 'Graphs',
    difficulty: 'Medium',
    platform: 'LeetCode #743',
    status: 'Solved',
    complexity: 'O(E log V) time',
    notes: 'Min-heap relaxation over adjacency list; track max distance.',
    solvedAt: '2026-12-12',
  },
  {
    id: 'prob-3',
    title: 'Longest Common Subsequence',
    topic: 'Dynamic Programming',
    difficulty: 'Medium',
    platform: 'LeetCode #1143',
    status: 'Solved',
    complexity: 'O(M·N) time · O(min(M,N)) space',
    notes: 'Match extends dp[i-1][j-1] + 1; mismatch takes max(up, left).',
    solvedAt: '2026-12-14',
  },
  {
    id: 'prob-4',
    title: 'Sort an Array (Merge Sort)',
    topic: 'Sorting',
    difficulty: 'Medium',
    platform: 'LeetCode #912',
    status: 'Solved',
    complexity: 'O(N log N) worst-case',
    notes: 'Stable divide-and-conquer split + two-pointer merge.',
    solvedAt: '2026-12-15',
  },
  {
    id: 'prob-5',
    title: '0/1 Knapsack / Partition Equal Subset Sum',
    topic: 'Dynamic Programming',
    difficulty: 'Medium',
    platform: 'LeetCode #416',
    status: 'Review',
    complexity: 'O(N·W) time',
    notes: 'Iterate capacity backwards for 1D space optimization.',
    solvedAt: '2026-12-17',
  },
  {
    id: 'prob-6',
    title: 'Word Ladder (Shortest Path BFS)',
    topic: 'Graphs',
    difficulty: 'Hard',
    platform: 'LeetCode #127',
    status: 'Todo',
    complexity: 'O(M^2 · N) time',
    notes: 'Wildcard pattern buckets avoid O(N^2) pairwise checks.',
    solvedAt: null,
  },
];

const problemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    topic: {
      type: String,
      enum: ['Graphs', 'Trees', 'Sorting', 'Dynamic Programming', 'Arrays', 'Strings'],
      default: 'Arrays',
    },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    platform: { type: String, default: 'LeetCode' },
    status: { type: String, enum: ['Todo', 'Review', 'Solved'], default: 'Todo' },
    complexity: { type: String, default: '' },
    notes: { type: String, default: '' },
    solvedAt: { type: String, default: null },
  },
  { timestamps: true }
);

const ProblemModel = mongoose.models.Problem || mongoose.model('Problem', problemSchema);

/**
 * Create a problem persistence store backed by MongoDB when MONGODB_URI is configured,
 * falling back seamlessly to a local JSON file store for zero-config local runs and tests.
 */
export function createProblemStore(options = {}) {
  const dataFile = options.dataFile || path.resolve(process.cwd(), 'data', 'problems.json');
  let mongoReady = false;

  async function init() {
    const uri = options.mongoUri ?? process.env.MONGODB_URI;
    if (uri) {
      try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
        mongoReady = true;
        const count = await ProblemModel.countDocuments();
        if (count === 0) {
          await ProblemModel.insertMany(DEFAULT_PROBLEMS);
        }
        return 'mongodb';
      } catch {
        mongoReady = false;
      }
    }
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    try {
      await fs.access(dataFile);
    } catch {
      await fs.writeFile(dataFile, JSON.stringify(DEFAULT_PROBLEMS, null, 2), 'utf8');
    }
    return 'json';
  }

  async function readJson() {
    const raw = await fs.readFile(dataFile, 'utf8');
    return JSON.parse(raw);
  }

  async function writeJson(list) {
    await fs.writeFile(dataFile, JSON.stringify(list, null, 2), 'utf8');
  }

  async function list(filters = {}) {
    let items = mongoReady ? await ProblemModel.find().lean() : await readJson();
    if (filters.difficulty && filters.difficulty !== 'All') {
      items = items.filter((p) => p.difficulty === filters.difficulty);
    }
    if (filters.topic && filters.topic !== 'All') {
      items = items.filter((p) => p.topic === filters.topic);
    }
    if (filters.status && filters.status !== 'All') {
      items = items.filter((p) => p.status === filters.status);
    }
    if (filters.q) {
      const needle = filters.q.toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(needle) ||
          p.topic.toLowerCase().includes(needle) ||
          (p.notes || '').toLowerCase().includes(needle)
      );
    }
    return items;
  }

  async function create(payload) {
    const doc = {
      id: `prob-${crypto.randomUUID().slice(0, 8)}`,
      title: String(payload.title || '').trim(),
      topic: payload.topic || 'Arrays',
      difficulty: payload.difficulty || 'Medium',
      platform: payload.platform || 'LeetCode',
      status: payload.status || 'Todo',
      complexity: payload.complexity || '',
      notes: payload.notes || '',
      solvedAt: payload.status === 'Solved' ? payload.solvedAt || new Date().toISOString().slice(0, 10) : null,
    };
    if (!doc.title) {
      throw new Error('Title is required');
    }
    if (mongoReady) {
      const saved = await ProblemModel.create(doc);
      return saved.toObject();
    }
    const items = await readJson();
    items.unshift(doc);
    await writeJson(items);
    return doc;
  }

  async function update(id, patch) {
    if (mongoReady) {
      const existing = await ProblemModel.findOne({ id });
      if (!existing) return null;
      Object.assign(existing, patch);
      if (patch.status === 'Solved' && !existing.solvedAt) {
        existing.solvedAt = new Date().toISOString().slice(0, 10);
      }
      await existing.save();
      return existing.toObject();
    }
    const items = await readJson();
    const idx = items.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const updated = { ...items[idx], ...patch, id };
    if (patch.status === 'Solved' && !updated.solvedAt) {
      updated.solvedAt = new Date().toISOString().slice(0, 10);
    }
    items[idx] = updated;
    await writeJson(items);
    return updated;
  }

  async function remove(id) {
    if (mongoReady) {
      const res = await ProblemModel.deleteOne({ id });
      return res.deletedCount > 0;
    }
    const items = await readJson();
    const next = items.filter((p) => p.id !== id);
    if (next.length === items.length) return false;
    await writeJson(next);
    return true;
  }

  return { init, list, create, update, remove, mode: () => (mongoReady ? 'mongodb' : 'json') };
}
