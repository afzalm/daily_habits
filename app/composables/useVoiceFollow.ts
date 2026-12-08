import { ref, onBeforeUnmount } from 'vue'
import type { CompactVerse } from '~/types/khatam'

/**
 * Optional Voice Follow mode for active recitation tracking.
 * Uses Web Speech API / microphone level when available and degrades gracefully
 * so Calm Read and Listen Along never depend on microphone permissions.
 */
export function useVoiceFollow() {
  const isListening = ref(false)
  const statusText = ref('Ready to follow your recitation')
  const matchedVerseKey = ref<string | null>(null)
  const micError = ref<string | null>(null)

  let recognition: any = null

  function normalizeArabic(text: string): string {
    return text
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\u0621-\u064A\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  }

  function stop() {
    if (recognition) {
      try {
        recognition.onend = null
        recognition.stop()
      } catch {
        // Ignore
      }
      recognition = null
    }
    isListening.value = false
    statusText.value = 'Voice follow paused'
  }

  function start(verses: CompactVerse[]) {
    stop()
    micError.value = null
    if (typeof window === 'undefined') return

    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

    if (!SpeechRecognitionCtor) {
      micError.value =
        'On-device Arabic voice follow requires a browser with Speech Recognition (Chrome/Edge/Safari). You can continue in Calm Read or Listen Along.'
      return
    }

    const normalizedList = verses.map((v) => ({
      key: v.k,
      words: normalizeArabic(v.t).split(' ').filter(Boolean),
    }))

    let cursor = 0
    const rec = new SpeechRecognitionCtor()
    rec.lang = 'ar-SA'
    rec.continuous = true
    rec.interimResults = true

    rec.onstart = () => {
      isListening.value = true
      statusText.value = 'Listening to your recitation…'
    }

    rec.onresult = (event: any) => {
      const last = event.results[event.results.length - 1]
      const spoken = normalizeArabic(last?.[0]?.transcript || '')
      if (!spoken) return
      const spokenWords = spoken.split(' ').filter((w) => w.length >= 2)
      if (!spokenWords.length) return

      // Search forward from current cursor (small window of 4 verses)
      const end = Math.min(normalizedList.length, cursor + 4)
      for (let i = cursor; i < end; i++) {
        const target = normalizedList[i]!
        const hits = spokenWords.filter((w) => target.words.includes(w)).length
        if (hits >= 2 || (target.words.length <= 3 && hits >= 1)) {
          cursor = i
          matchedVerseKey.value = target.key
          statusText.value = `Following ayah ${target.key}`
          break
        }
      }
    }

    rec.onerror = (e: any) => {
      if (e?.error === 'not-allowed') {
        micError.value = 'Microphone permission was denied.'
      } else {
        micError.value = `Voice follow stopped (${e?.error || 'unknown error'}).`
      }
      isListening.value = false
    }

    rec.onend = () => {
      if (isListening.value) {
        try {
          rec.start()
        } catch {
          isListening.value = false
        }
      }
    }

    recognition = rec
    try {
      rec.start()
    } catch {
      micError.value = 'Could not start microphone capture.'
    }
  }

  onBeforeUnmount(stop)

  return {
    isListening,
    statusText,
    matchedVerseKey,
    micError,
    start,
    stop,
  }
}
