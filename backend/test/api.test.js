import { describe, expect, it } from 'vitest';
import request from 'supertest';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';
import { createApp } from '../src/app.js';
import { normalizeCalendar, normalizeLeetCodeProfile } from '../src/leetcode.js';

describe('AlgoVault API', () => {
  it('supports health check, problem CRUD, and topic/difficulty filters', async () => {
    const tmpFile = path.join(os.tmpdir(), `algovault-test-${Date.now()}.json`);
    const app = await createApp({ storeOptions: { dataFile: tmpFile, mongoUri: '' } });

    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.ok).toBe(true);
    expect(health.body.storage).toBe('json');

    const created = await request(app).post('/api/problems').send({
      title: 'Course Schedule II',
      topic: 'Graphs',
      difficulty: 'Medium',
      status: 'Solved',
    });
    expect(created.status).toBe(201);
    expect(created.body.title).toBe('Course Schedule II');

    const filtered = await request(app).get('/api/problems?topic=Graphs&difficulty=Medium');
    expect(filtered.status).toBe(200);
    expect(filtered.body.items.some((p) => p.id === created.body.id)).toBe(true);

    const patched = await request(app).patch(`/api/problems/${created.body.id}`).send({ status: 'Review' });
    expect(patched.status).toBe(200);
    expect(patched.body.status).toBe('Review');

    const del = await request(app).delete(`/api/problems/${created.body.id}`);
    expect(del.status).toBe(204);

    await fs.rm(tmpFile, { force: true });
  });

  it('normalizes LeetCode GraphQL stats and calendar heatmap accurately', () => {
    const profile = normalizeLeetCodeProfile({
      username: 'Deepakmeena011',
      profile: { ranking: 345120 },
      submitStatsGlobal: {
        acSubmissionNum: [
          { difficulty: 'All', count: 235 },
          { difficulty: 'Easy', count: 95 },
          { difficulty: 'Medium', count: 126 },
          { difficulty: 'Hard', count: 14 },
        ],
      },
      userCalendar: {
        streak: 82,
        totalActiveDays: 163,
        submissionCalendar: JSON.stringify({ [Math.floor(Date.now() / 1000)]: 3 }),
      },
      tagProblemCounts: {
        fundamental: [{ tagName: 'Array', problemsSolved: 114 }],
        intermediate: [{ tagName: 'Depth-First Search', problemsSolved: 35 }],
        advanced: [{ tagName: 'Dynamic Programming', problemsSolved: 18 }],
      },
    });

    expect(profile.difficultyCounts.All).toBe(235);
    expect(profile.streak).toBe(82);
    expect(profile.topTags[0]).toEqual({ tagName: 'Array', problemsSolved: 114 });
    expect(profile.heatmap.length).toBe(140);
    expect(profile.heatmap[139].count).toBeGreaterThanOrEqual(3);
  });

  it('handles malformed calendar JSON gracefully', () => {
    const cal = normalizeCalendar('not-json', 10);
    expect(cal).toHaveLength(10);
    expect(cal.every((d) => d.count === 0)).toBe(true);
  });
});
