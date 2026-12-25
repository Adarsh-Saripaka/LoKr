const DB_NAME = 'LoKr';
const DB_VERSION = 1;
const DB_STORE_NAME = 'vault';
const DB_RECORD_KEY = 'main';

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DB_STORE_NAME)) {
        db.createObjectStore(DB_STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run(mode, action) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE_NAME, mode);
    const request = action(tx.objectStore(DB_STORE_NAME));
    tx.oncomplete = () => {
      db.close();
      resolve(request.result);
    };
    // A failed request also aborts the transaction, so one handler covers both.
    tx.onabort = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export function saveVault(vault) {
  return run('readwrite', (store) => store.put(vault, DB_RECORD_KEY));
}

export async function loadVault() {
  const vault = await run('readonly', (store) => store.get(DB_RECORD_KEY));
  return vault ?? null;
}

export function deleteVault() {
  return run('readwrite', (store) => store.delete(DB_RECORD_KEY));
}