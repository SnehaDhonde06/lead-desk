import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('a sales manager cannot list, open or annotate accounts leads', async (ctx) => {
  const t = await startTestServer();
  ctx.after(t.close);
  addUser(t.db, { id: 2, role: 'manager', team: 'sales' });
  t.db.prepare("INSERT INTO leads (id, name, email, message, team) VALUES (7, 'A', 'a@b.c', 'Hi', 'accounts')").run();

  const list = await t.request('/api/leads', { userId: 2 });
  const detail = await t.request('/api/leads/7', { userId: 2 });
  const note = await t.request('/api/leads/7/notes', { method: 'POST', userId: 2, body: { text: 'x' } });

  assert.equal(list.body.length, 0);
  assert.equal(detail.status, 404);
  assert.equal(note.status, 404);
});