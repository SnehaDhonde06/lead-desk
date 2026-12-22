process.env.TZ = 'UTC';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('leads today comes from the database and uses the IST day', async (ctx) => {
  const t = await startTestServer({ clock: () => new Date('2026-12-22T10:00:00+05:30') });
  ctx.after(t.close);
  const insert = t.db.prepare("INSERT INTO leads (name, email, message, created_at) VALUES ('A', 'a@b.c', 'Hi', ?)");
  insert.run('2026-12-21T19:00:00.000Z'); // today in IST
  insert.run('2026-12-21T18:00:00.000Z'); // yesterday in IST
  const res = await t.request('/api/stats');
  assert.equal(res.body.leadsToday, 1);
});