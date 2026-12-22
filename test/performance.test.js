import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('lead list uses a fixed number of queries', async (ctx) => {
  const t = await startTestServer();
  ctx.after(t.close);
  addUser(t.db, { id: 1, role: 'admin', team: 'sales' });
  const insert = t.db.prepare("INSERT INTO leads (name, email, message, owner_id) VALUES ('A', 'a@b.c', 'Hi', 1)");
  for (let i = 0; i < 20; i++) insert.run();

  let queries = 0;
  const prepare = t.db.prepare.bind(t.db);
  t.db.prepare = (sql) => (queries++, prepare(sql));
  const res = await t.request('/api/leads', { userId: 1 });

  assert.equal(res.body.length, 20);
  assert.equal(res.body[0].owner_name, 'User 1');
  assert.equal(queries, 2); // the signed-in user + the list
});