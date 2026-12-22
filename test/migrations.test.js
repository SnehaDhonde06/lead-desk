import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';
import { addUser } from './helpers.js';

test('notes written before the content column keep their text', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mig-'));
  for (const f of ['001_init.sql', '002_notes.sql']) copyFileSync(join('server/migrations', f), join(dir, f));
  const db = openDb();
  migrate(db, dir);
  addUser(db, { id: 1, role: 'admin', team: 'sales' });
  db.exec("INSERT INTO leads (id, name, email, message) VALUES (1, 'A', 'a@b.c', 'Hi')");
  db.exec("INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'Called once')");

  migrate(db);

  assert.equal(db.prepare('SELECT content FROM notes').get().content, 'Called once');
});