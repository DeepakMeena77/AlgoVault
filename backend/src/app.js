import express from 'express';
import cors from 'cors';
import { createProblemStore } from './store.js';
import { fetchLeetCodeProfile } from './leetcode.js';

export async function createApp(options = {}) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const store = options.store || createProblemStore(options.storeOptions);
  const storageMode = await store.init();
  const leetcodeFetcher = options.leetcodeFetcher || fetchLeetCodeProfile;

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'algovault-api', storage: storageMode });
  });

  app.get('/api/leetcode/:username', async (req, res) => {
    const profile = await leetcodeFetcher(req.params.username);
    if (profile?.notFound) {
      return res.status(404).json({ error: profile.error });
    }
    return res.json(profile);
  });

  app.get('/api/problems', async (req, res) => {
    const items = await store.list({
      difficulty: req.query.difficulty,
      topic: req.query.topic,
      status: req.query.status,
      q: req.query.q,
    });
    res.json({ items, storage: store.mode() });
  });

  app.post('/api/problems', async (req, res) => {
    try {
      const created = await store.create(req.body || {});
      res.status(201).json(created);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  app.patch('/api/problems/:id', async (req, res) => {
    const updated = await store.update(req.params.id, req.body || {});
    if (!updated) {
      return res.status(404).json({ error: 'Problem not found' });
    }
    return res.json(updated);
  });

  app.delete('/api/problems/:id', async (req, res) => {
    const ok = await store.remove(req.params.id);
    if (!ok) {
      return res.status(404).json({ error: 'Problem not found' });
    }
    return res.status(204).send();
  });

  return app;
}
