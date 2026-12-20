// IndexedDB STL cache keyed by cacheKey() (generator commit + entry +
// defines). Best effort: private mode, a full quota or a missing IndexedDB
// only mean no cache, never a failed export.
const DB = "sortimo-planner-stl", STORE = "stl";

let dbp: Promise<IDBDatabase | null> | null = null;
function db(): Promise<IDBDatabase | null> {
  return (dbp ??= new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  }));
}

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  return db().then((d) => new Promise<T | undefined>((resolve) => {
    if (!d) return resolve(undefined);
    try {
      const tx = d.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  }));
}

export const getStl = (key: string) => run<ArrayBuffer>("readonly", (s) => s.get(key) as IDBRequest<ArrayBuffer>);
export const putStl = (key: string, stl: ArrayBuffer) => run("readwrite", (s) => s.put(stl, key)).then(() => undefined);
export const clearStl = () => run("readwrite", (s) => s.clear()).then(() => undefined);
