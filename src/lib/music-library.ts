/** Local Music Library: Files Stay In This Browser (IndexedDB) And Never Upload Or Sync. */
export type LocalTrack = { id: string; name: string; caption?: string; type: string; size: number; blob: Blob };
export const AUDIO_TYPES = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/wave", "audio/ogg", "audio/mp4", "audio/aac", "audio/flac", "audio/x-m4a"] as const;
export const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

export function checkAudioFile(f: { name: string; type: string; size: number }): string | null {
  const ext = f.name.toLowerCase().split(".").pop() ?? "";
  const okType = (AUDIO_TYPES as readonly string[]).includes(f.type) || ["mp3", "wav", "ogg", "m4a", "aac", "flac"].includes(ext);
  if (!okType) return "Only MP3, WAV, OGG, M4A, AAC, And FLAC Audio Files Are Supported.";
  if (f.size > MAX_AUDIO_BYTES) return "This File Is Larger Than 20 MB.";
  if (f.size === 0) return "This File Is Empty.";
  return null;
}

const DB = "ss-music"; const STORE = "tracks";
function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 2);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE, { keyPath: "id" }); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open();
  return new Promise((res, rej) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => res(req.result as T);
    req.onerror = () => rej(req.error);
  });
}
export const listLocal = () => tx<LocalTrack[]>("readonly", (s) => s.getAll());
export const putLocal = (t: LocalTrack) => tx<unknown>("readwrite", (s) => s.put(t));
export const deleteLocal = (id: string) => tx<unknown>("readwrite", (s) => s.delete(id));
