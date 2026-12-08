import { ref, onMounted, onBeforeUnmount } from 'vue'

export interface DhikrAudioEntry {
  src: string
  source: 'human-hisn' | 'human-qari' | 'chirp3hd'
  label: string
}

type DhikrManifest = Record<string, DhikrAudioEntry>

let manifestCache: DhikrManifest | null = null
const WARMUP_SECONDS = 3

function waitForAudioReady(el: HTMLAudioElement): Promise<void> {
  if (el.readyState >= 3) return Promise.resolve()
  return new Promise((resolve) => {
    let settled = false
    const done = () => {
      if (settled) return
      settled = true
      el.removeEventListener('canplay', done)
      el.removeEventListener('canplaythrough', done)
      el.removeEventListener('error', done)
      resolve()
    }
    el.addEventListener('canplay', done, { once: true })
    el.addEventListener('canplaythrough', done, { once: true })
    el.addEventListener('error', done, { once: true })
    setTimeout(done, 4500)
  })
}

export function useDhikrAudio() {
  const manifest = ref<DhikrManifest>(manifestCache || {})
  const playingId = ref<string | null>(null)
  const isPreparing = ref(false)
  const prepareSeconds = ref(0)
  const audioError = ref<string | null>(null)

  let audioEl: HTMLAudioElement | null = null
  let cancelled = false

  async function ensureManifest() {
    if (manifestCache) {
      manifest.value = manifestCache
      return
    }
    try {
      const res = await fetch('/audio/dhikr/manifest.json', { cache: 'no-store' })
      if (!res.ok) return
      manifestCache = (await res.json()) as DhikrManifest
      manifest.value = manifestCache
    } catch {
      // Manifest not generated yet; fail silently
    }
  }

  function stop() {
    cancelled = true
    isPreparing.value = false
    prepareSeconds.value = 0
    if (audioEl) {
      audioEl.pause()
      audioEl.src = ''
      audioEl = null
    }
    playingId.value = null
  }

  function waitWarmupSeconds(seconds = WARMUP_SECONDS): Promise<boolean> {
    return new Promise((resolve) => {
      isPreparing.value = true
      prepareSeconds.value = seconds
      const timer = setInterval(() => {
        if (cancelled) {
          clearInterval(timer)
          isPreparing.value = false
          prepareSeconds.value = 0
          resolve(false)
          return
        }
        if (prepareSeconds.value > 1) {
          prepareSeconds.value -= 1
        } else {
          clearInterval(timer)
          isPreparing.value = false
          prepareSeconds.value = 0
          resolve(true)
        }
      }, 1000)
    })
  }

  function hasAudio(id: string): boolean {
    return Boolean(manifest.value[id]?.src)
  }

  function getEntry(id: string): DhikrAudioEntry | undefined {
    return manifest.value[id]
  }

  async function togglePlay(id: string) {
    if (playingId.value === id) {
      stop()
      return
    }
    stop()
    cancelled = false
    audioError.value = null
    const entry = manifest.value[id]
    if (!entry?.src) return

    const el = new Audio(`${entry.src}?v=2`)
    el.preload = 'auto'
    audioEl = el
    playingId.value = id

    el.onended = () => {
      if (playingId.value === id) playingId.value = null
    }
    el.onerror = () => {
      if (playingId.value === id) playingId.value = null
      audioError.value = 'Could not play audio clip.'
    }

    try {
      el.load()
      const [ok] = await Promise.all([waitWarmupSeconds(WARMUP_SECONDS), waitForAudioReady(el)])
      if (!ok || cancelled || playingId.value !== id) return
      el.currentTime = 0
      await el.play()
    } catch {
      if (!cancelled) {
        playingId.value = null
        audioError.value = 'Playback was blocked by the browser.'
      }
    }
  }

  onMounted(ensureManifest)
  onBeforeUnmount(stop)

  return {
    manifest,
    playingId,
    isPreparing,
    prepareSeconds,
    audioError,
    hasAudio,
    getEntry,
    togglePlay,
    stop,
  }
}
