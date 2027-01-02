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

async function saveFile(name, text) {
  if (window.showSaveFilePicker) {
    const handle = await window.showSaveFilePicker({
      suggestedName: name,
      types: [{ description: 'LoKr share', accept: { 'application/json': ['.json'] } }],
    });
    const writer = await handle.createWritable();
    await writer.write(text);
    await writer.close();
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadShares(recoveryKey, n, k) {
  const shares = await splitKey(recoveryKey, n, k);
  localStorage.setItem(POLICY, JSON.stringify({ n, k }));

  await new Promise((resolve) => {
    const dialog = document.createElement('dialog');
    dialog.style.cssText = 'margin:auto;padding:20px;border-radius:8px;border:1px solid #212530;background:#14171D;color:#F1F3F7;max-width:360px';
    dialog.addEventListener('cancel', (e) => e.preventDefault()); // Esc must not lose the shares

    const title = document.createElement('p');
    title.textContent = `Save each share in a different place. Any ${k} of ${n} restore access.`;
    dialog.append(title);

    const button = (label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = 'display:block;width:100%;margin-top:8px;padding:8px;border-radius:4px;background:#2563EB;color:#fff;cursor:pointer';
      dialog.append(b);
      return b;
    };

    const saved = new Set();
    let done;
    shares.forEach((share, i) => {
      const b = button(`Save share ${i + 1} of ${n}`);
      b.onclick = async () => {
        try {
          await saveFile(`lokr-share-${i + 1}-of-${n}.json`, JSON.stringify(share));
          saved.add(i);
          b.textContent = `Share ${i + 1} saved (click to save again)`;
          done.disabled = saved.size < n;
          done.style.opacity = done.disabled ? '0.4' : '1';
        } catch {
          b.textContent = `Share ${i + 1} not saved. Try again`;
        }
      };
    });

    done = button('Done');
    done.disabled = true;
    done.style.opacity = '0.4';
    done.onclick = () => {
      dialog.close();
      dialog.remove();
      resolve();
    };

    document.body.append(dialog);
    dialog.showModal();
  });
}