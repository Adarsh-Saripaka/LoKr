import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitKey, combineShares } from './shares.js';

const KEY = 'test-recovery-key';

test('any 3 of 5 shares rebuild the key', async () => {
  const s = await splitKey(KEY, 5, 3);
  assert.equal(s.length, 5);
  for (let a = 0; a < 5; a++)
    for (let b = a + 1; b < 5; b++)
      for (let c = b + 1; c < 5; c++)
        assert.equal(await combineShares([s[a], s[b], s[c]]), KEY);
});

test('fewer than k shares are rejected', async () => {
  const s = await splitKey(KEY, 5, 3);
  await assert.rejects(combineShares([]), /No shares/);
  await assert.rejects(combineShares([s[0]]), /different shares/);
  await assert.rejects(combineShares([s[0], s[1]]), /different shares/);
});

test('repeating a share does not count twice', async () => {
  const s = await splitKey(KEY, 3, 2);
  await assert.rejects(combineShares([s[0], s[0]]), /different shares/);
});

test('shares from different splits or apps are rejected', async () => {
  const a = await splitKey(KEY, 3, 2);
  const b = await splitKey(KEY, 3, 2);
  await assert.rejects(combineShares([a[0], b[1]]), /Invalid Share/);
  await assert.rejects(combineShares([a[0], { ...a[1], app: 'other' }]), /Invalid Share/);
});

test('extra shares are fine', async () => {
  const s = await splitKey(KEY, 3, 2);
  assert.equal(await combineShares(s), KEY);
});
