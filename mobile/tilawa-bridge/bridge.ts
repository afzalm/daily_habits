import { createTilawa, type Tilawa, type LoadProgress } from '@tilawa/core/web'
import type { TilawaSession, PositionCandidate } from '@tilawa/core'

const TTL_MS = 7 * 24 * 60 * 60 * 1000
const DB_NAME = 'tilawa-mobile-cache-v1'
const STORE_NAME = 'models'

interface CachedRecord {
  bytes: Uint8Array
  cachedAt: number
}

function openCacheDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function createIndexedDbStorage() {
  return {
    async get(key: string): Promise<Uint8Array | null> {
      try {
        const db = await openCacheDb()
        return await new Promise<Uint8Array | null>((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readonly')
          const req = tx.objectStore(STORE_NAME).get(key)
          req.onsuccess = () => {
            const rec = req.result as CachedRecord | undefined
            if (!rec) {
              resolve(null)
              return
            }
            const online = typeof navigator === 'undefined' || navigator.onLine !== false
            if (rec.cachedAt > 0 && Date.now() - rec.cachedAt >= TTL_MS && online) {
              resolve(null)
              return
            }
            resolve(rec.bytes)
          }
          req.onerror = () => resolve(null)
        })
      } catch {
        return null
      }
    },
    async put(key: string, bytes: Uint8Array): Promise<void> {
      try {
        const db = await openCacheDb()
        await new Promise<void>((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readwrite')
          tx.objectStore(STORE_NAME).put({ bytes, cachedAt: Date.now() } satisfies CachedRecord, key)
          tx.oncomplete = () => resolve()
          tx.onerror = () => resolve()
        })
      } catch {
        // Ignore storage errors
      }
    },
    async delete(key: string): Promise<void> {
      try {
        const db = await openCacheDb()
        await new Promise<void>((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readwrite')
          tx.objectStore(STORE_NAME).delete(key)
          tx.oncomplete = () => resolve()
          tx.onerror = () => resolve()
        })
      } catch {
        // Ignore
      }
    },
    async keys(): Promise<string[]> {
      try {
        const db = await openCacheDb()
        return await new Promise<string[]>((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readonly')
          const req = tx.objectStore(STORE_NAME).getAllKeys()
          req.onsuccess = () => resolve((req.result as string[]) || [])
          req.onerror = () => resolve([])
        })
      } catch {
        return []
      }
    },
  }
}

function postNative(payload: Record<string, unknown>) {
  const json = JSON.stringify(payload)
  const w = window as unknown as {
    AndroidTilawa?: { onMessage: (msg: string) => void }
    webkit?: { messageHandlers?: { tilawa?: { postMessage: (msg: string) => void } } }
  }
  if (w.AndroidTilawa && typeof w.AndroidTilawa.onMessage === 'function') {
    w.AndroidTilawa.onMessage(json)
  } else if (w.webkit?.messageHandlers?.tilawa) {
    w.webkit.messageHandlers.tilawa.postMessage(json)
  }
}

function base64ToFloat32(b64: string): Float32Array {
  const bin = atob(b64)
  const len = bin.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) {
    bytes[i] = bin.charCodeAt(i)
  }
  return new Float32Array(bytes.buffer)
}

let tilawaInstance: Tilawa | null = null
let activeSession: TilawaSession | null = null
let unsubscribe: (() => void) | null = null

async function tryLocalReference(url: string) {
  try {
    const res = await fetch(url)
    if (res.ok) return await res.json()
  } catch {
    // Fallback to remote reference
  }
  return undefined
}

async function start(options?: { wasmPaths?: string; referenceUrl?: string }) {
  try {
    stop()
    if (!tilawaInstance) {
      const localRef = options?.referenceUrl ? await tryLocalReference(options.referenceUrl) : undefined
      tilawaInstance = await createTilawa({
        tier: 'auto',
        providers: ['wasm'],
        threads: 1,
        ...(options?.wasmPaths ? { wasmPaths: options.wasmPaths } : {}),
        ...(localRef ? { reference: localRef } : {}),
        storage: createIndexedDbStorage(),
        onProgress: (p: LoadProgress) => {
          postNative({
            type: 'progress',
            stage: p.stage,
            fraction: p.fraction,
            fromCache: p.fromCache,
          })
        },
      })
    }

    const session = tilawaInstance.startFreeRecitation()
    activeSession = session
    unsubscribe = session.subscribe((ev) => {
      if (ev.type === 'position' && ev.observed.length > 0) {
        const seen = new Set<string>()
        const top5: Array<{ surah: number; ayah: number; confidence: number }> = []
        for (const c of ev.observed as PositionCandidate[]) {
          const key = `${c.word.surah}:${c.word.ayah}`
          if (seen.has(key)) continue
          seen.add(key)
          top5.push({
            surah: c.word.surah,
            ayah: c.word.ayah,
            confidence: c.confidence,
          })
          if (top5.length >= 5) break
        }
        if (top5.length > 0) {
          postNative({ type: 'matches', candidates: top5 })
        }
      }
    })
    postNative({ type: 'ready' })
  } catch (err) {
    postNative({
      type: 'error',
      message: err instanceof Error ? err.message : 'Failed to initialize Tilawa engine',
    })
  }
}

function pushAudioBase64(b64: string, sampleRate: number) {
  if (!activeSession) return
  try {
    const samples = base64ToFloat32(b64)
    void activeSession.pushAudio(samples, sampleRate).catch((err) => {
      postNative({
        type: 'error',
        message: err instanceof Error ? err.message : 'Audio inference error',
      })
    })
  } catch {
    // Ignore malformed chunk
  }
}

function stop() {
  unsubscribe?.()
  unsubscribe = null
  const session = activeSession
  activeSession = null
  if (session) {
    try {
      session.end()
    } catch {
      // Ignore
    }
    try {
      session.dispose()
    } catch {
      // Ignore
    }
  }
  postNative({ type: 'stopped' })
}

;(window as unknown as Record<string, unknown>).tilawaBridge = {
  start,
  pushAudioBase64,
  stop,
}

postNative({ type: 'booted' })
