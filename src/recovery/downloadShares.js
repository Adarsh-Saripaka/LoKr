import { splitKey } from './shares.js';

export async function downloadShares(recoveryKey, n, k) {
  const shares = await splitKey(recoveryKey, n, k);

  shares.forEach((share, index) => {
    const blob = new Blob([JSON.stringify(share)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lokr-share-${index + 1}-of-${n}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });
}