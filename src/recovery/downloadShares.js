import { splitKey } from './shares.js';

const POLICY = 'lokr-share-policy';

export function getSharePolicy() {
  try {
    const { n, k } = JSON.parse(localStorage.getItem(POLICY));
    if (n >= k && k >= 2) return { n, k };
  } catch {
  }
  return { n: 3, k: 2 };
}

export async function downloadShares(recoveryKey, n, k) {
  const shares = await splitKey(recoveryKey, n, k);
  localStorage.setItem(POLICY, JSON.stringify({ n, k }));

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
