import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createVault, unlock, save, changePassword, recover } from './vault.js';

test('vault lifecycle', async () => {
  const a = await createVault('first password 1');
  const v1 = await save(a.vault, a.key, [{ name: 'GitHub', password: 's3cret' }]);
  assert.ok(!JSON.stringify(v1).includes('GitHub'), 'no plaintext at rest');

  const restored = JSON.parse(JSON.stringify(v1)); // backup -> fresh machine
  assert.equal((await unlock(restored, 'first password 1')).entries[0].password, 's3cret');
  await assert.rejects(unlock(v1, 'wrong password'));

  const c = v1.data.ct;
  const bad = { ...v1, data: { ...v1.data, ct: (c[0] === 'A' ? 'B' : 'A') + c.slice(1) } };
  await assert.rejects(unlock(bad, 'first password 1'), 'tampering detected');

  const changed = await changePassword(v1, 'first password 1', 'second password 2');
  await assert.rejects(unlock(changed.vault, 'first password 1'));
  await assert.rejects(
    unlock({ ...changed.vault, byPassword: v1.byPassword, salt: v1.salt }, 'first password 1'),
    'old vault key cannot open new data'
  );
  await assert.rejects(recover(changed.vault, a.recoveryKey, 'x'.repeat(12)), 'old recovery key dead');

  const r = await recover(changed.vault, changed.recoveryKey, 'third password 3');
  assert.equal(r.entries[0].name, 'GitHub');
});
