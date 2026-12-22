process.env.TZ = 'UTC'; // same as AWS Lambda
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { digestWindow } from '../server/lib/digest.js';

test('summary window starts at IST midnight', () => {
  const { start, end } = digestWindow(new Date('2026-12-22T09:00:00+05:30'));
  assert.equal(start.toISOString(), '2026-12-20T18:30:00.000Z');
  assert.equal(end.toISOString(), '2026-12-21T18:29:59.999Z');
});