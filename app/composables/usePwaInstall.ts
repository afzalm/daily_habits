import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const DISMISS_KEY = 'khatam:pwa-install-dismissed:v1'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const isStandalone = ref(false)
const isIosSafari = ref(false)
const dismissed = ref(false)
const installedJustNow = ref(false)

export function usePwaInstall() {
  function onBeforeInstallPrompt(e: Event) {
    e.preventDefault()
    deferredPrompt.value = e as BeforeInstallPromptEvent
  }

  function onAppInstalled() {
    deferredPrompt.value = null
    isStandalone.value = true
    installedJustNow.value = true
  }

  onMounted(() => {
    if (typeof window === 'undefined') return

    try {
      dismissed.value = localStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      dismissed.value = false
    }

    const standaloneMatch = window.matchMedia?.('(display-mode: standalone)').matches
    const iosStandalone = Boolean((window.navigator as any).standalone)
    isStandalone.value = Boolean(standaloneMatch || iosStandalone)

    const ua = window.navigator.userAgent || ''
    const isIos = /iPhone|iPad|iPod/i.test(ua)
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua)
    isIosSafari.value = isIos && isSafari && !isStandalone.value

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onAppInstalled)
  })

  onBeforeUnmount(() => {
    if (typeof window === 'undefined') return
    window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.removeEventListener('appinstalled', onAppInstalled)
  })

  const canPromptNative = computed(() => Boolean(deferredPrompt.value) && !isStandalone.value)

  const showInstallBanner = computed(() => {
    if (isStandalone.value || dismissed.value) return false
    return canPromptNative.value || isIosSafari.value
  })

  async function installApp() {
    if (!deferredPrompt.value) return
    await deferredPrompt.value.prompt()
    const choice = await deferredPrompt.value.userChoice
    if (choice.outcome === 'accepted') {
      installedJustNow.value = true
    }
    deferredPrompt.value = null
  }

  function dismissBanner() {
    dismissed.value = true
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // Ignore
    }
  }

  return {
    isStandalone,
    isIosSafari,
    canPromptNative,
    showInstallBanner,
    installedJustNow,
    installApp,
    dismissBanner,
  }
}
