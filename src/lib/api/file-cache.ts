export type StoredFileVariant = "full" | "thumb";

export interface CachedStoredFile {
  blob: Blob;
  objectUrl: string;
  variant: StoredFileVariant;
}

const MAX_CACHE_ENTRIES = 120;
const MAX_CACHE_BYTES = 64 * 1024 * 1024;
const cacheEntries = new Map<string, CacheRecord>();
const objectUrlRecords = new Map<string, CacheRecord>();
const inflightRequests = new Map<string, Promise<CachedStoredFile>>();
let cacheGeneration = 0;
let cacheBytes = 0;

interface CacheRecord {
  entry: CachedStoredFile;
  byteLength: number;
  refCount: number;
  pendingUntil: number;
  inCache: boolean;
}

function toCacheKey(contentPath: string, variant: StoredFileVariant): string {
  return `${variant}:${contentPath}`;
}

function createObjectUrlSafe(blob: Blob): string {
  if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return "";
  return URL.createObjectURL(blob);
}

function revokeRecord(record: CacheRecord): void {
  const url = record.entry.objectUrl;
  if (url && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
    URL.revokeObjectURL(url);
    objectUrlRecords.delete(url);
  }
}

function removeRecord(key: string, record: CacheRecord): void {
  cacheEntries.delete(key);
  cacheBytes = Math.max(0, cacheBytes - record.byteLength);
  record.inCache = false;
  if (record.refCount === 0) revokeRecord(record);
}

function evictFor(incomingBytes = 0, protectedKey?: string): void {
  const now = Date.now();
  while (cacheEntries.size >= MAX_CACHE_ENTRIES || cacheBytes + incomingBytes > MAX_CACHE_BYTES) {
    const candidate = [...cacheEntries.entries()].find(([key, record]) =>
      key !== protectedKey && record.refCount === 0 && record.pendingUntil <= now,
    );
    if (!candidate) return;
    removeRecord(candidate[0], candidate[1]);
  }
}

function touchEntry(key: string, record: CacheRecord): CachedStoredFile {
  cacheEntries.delete(key);
  cacheEntries.set(key, record);
  return record.entry;
}

export function buildStoredFilePath(
  contentPath: string,
  variant: StoredFileVariant = "full",
): string {
  if (variant === "full") return contentPath;
  const separator = contentPath.includes("?") ? "&" : "?";
  return `${contentPath}${separator}variant=thumb`;
}

export function getCachedStoredFile(
  contentPath: string,
  variant: StoredFileVariant = "full",
): CachedStoredFile | null {
  const exactKey = toCacheKey(contentPath, variant);
  const exact = cacheEntries.get(exactKey);
  if (exact) return touchEntry(exactKey, exact);

  if (variant === "thumb") {
    const fullKey = toCacheKey(contentPath, "full");
    const full = cacheEntries.get(fullKey);
    if (full) return touchEntry(fullKey, full);
  }
  return null;
}

export function getPreviewFallbackStoredFile(
  contentPath: string,
  variant: StoredFileVariant = "full",
): CachedStoredFile | null {
  const exact = getCachedStoredFile(contentPath, variant);
  if (exact) return exact;

  if (variant === "full") {
    const thumbKey = toCacheKey(contentPath, "thumb");
    const thumb = cacheEntries.get(thumbKey);
    if (thumb) return touchEntry(thumbKey, thumb);
  }
  return null;
}

/** Pins a displayed object URL so LRU eviction cannot revoke it while an image uses it. */
export function retainStoredFileUrl(url: string): () => void {
  const record = objectUrlRecords.get(url);
  if (!record) return () => undefined;
  record.refCount += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    record.refCount = Math.max(0, record.refCount - 1);
    if (!record.inCache && record.refCount === 0) revokeRecord(record);
    evictFor();
  };
}

export function loadStoredFile(
  contentPath: string,
  variant: StoredFileVariant,
  fetcher: (requestPath: string) => Promise<Blob>,
): Promise<CachedStoredFile> {
  const cached = getCachedStoredFile(contentPath, variant);
  if (cached) return Promise.resolve(cached);

  const key = toCacheKey(contentPath, variant);
  const existing = inflightRequests.get(key);
  if (existing) return existing;

  const generation = cacheGeneration;
  const requestPath = buildStoredFilePath(contentPath, variant);
  const promise = fetcher(requestPath)
    .then((blob) => {
      if (generation !== cacheGeneration) return { blob, objectUrl: "", variant };
      const entry: CachedStoredFile = { blob, objectUrl: createObjectUrlSafe(blob), variant };
      const record: CacheRecord = {
        entry,
        byteLength: blob.size,
        refCount: 0,
        pendingUntil: Date.now() + 1_000,
        inCache: true,
      };
      evictFor(blob.size, key);
      cacheEntries.set(key, record);
      cacheBytes += blob.size;
      if (entry.objectUrl) objectUrlRecords.set(entry.objectUrl, record);
      globalThis.setTimeout(() => evictFor(), 1_050);
      return entry;
    })
    .finally(() => {
      if (inflightRequests.get(key) === promise) inflightRequests.delete(key);
    });

  inflightRequests.set(key, promise);
  return promise;
}

export function clearStoredFileCache(): void {
  cacheGeneration += 1;
  for (const record of objectUrlRecords.values()) {
    record.inCache = false;
    revokeRecord(record);
  }
  cacheEntries.clear();
  objectUrlRecords.clear();
  inflightRequests.clear();
  cacheBytes = 0;
}
