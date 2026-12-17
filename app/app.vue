<script setup lang="ts">
import { onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useKhatamStore } from '~/composables/useKhatamStore'
import { usePrayerAndHijri } from '~/composables/usePrayerAndHijri'
import { useQuranBundle } from '~/composables/useQuranBundle'
import { usePwaInstall } from '~/composables/usePwaInstall'
import { useDhikrAudio } from '~/composables/useDhikrAudio'
import { useQariAudio } from '~/composables/useQariAudio'
import { useAnalytics } from '~/composables/useAnalytics'
import { useAppLocale } from '~/composables/useAppLocale'

const route = useRoute()
const { locale, t, localePath, switchLocalePath } = useAppLocale()
useHead({
  htmlAttrs: {
    lang: () => locale.value,
  },
})
const { plan, toggleTheme } = useKhatamStore()
const { hijri, nextPrayer } = usePrayerAndHijri()
const { ensureIndexLoaded } = useQuranBundle()
const { canPromptNative, showInstallBanner, installApp, dismissBanner } = usePwaInstall()
const { playingId: dhikrPlayingId } = useDhikrAudio()
const { isPlaying: qariIsPlaying } = useQariAudio()
const { trackEvent, trackPageView } = useAnalytics()

const hasActiveAudio = computed(() => Boolean(dhikrPlayingId.value || qariIsPlaying.value))

function onGlobalKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && showInstallBanner.value) {
    dismissBanner()
  }
}

onMounted(() => {
  ensureIndexLoaded()
  trackPageView(route.fullPath)
  window.addEventListener('keydown', onGlobalKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
})

watch(
  () => route.fullPath,
  (path) => {
    trackPageView(path)
  }
)

function onToggleTheme() {
  toggleTheme()
  trackEvent('theme_toggled', { theme: plan.value.theme })
}
</script>

<template>
  <div class="app-shell" :class="{ 'app-shell--with-audio': hasActiveAudio }">
    <NuxtPwaManifest />
    <header class="topbar">
      <div class="topbar-top">
        <NuxtLink :to="localePath('/')" class="topbar-brand">
          <span class="topbar-brand-mark" aria-hidden="true">خ</span>
          <span>{{ t.brand }}</span>
        </NuxtLink>

        <div class="topbar-context">
          <span class="badge topbar-hijri">{{ hijri.formatted }}</span>
          <span class="badge badge-accent">
            {{ t.prayerIn(nextPrayer.label, nextPrayer.countdown) }}
          </span>
          <NuxtLink
            :to="switchLocalePath"
            class="btn btn-sm"
            :aria-label="t.switchLangAria"
          >
            {{ t.switchLangLabel }}
          </NuxtLink>
          <button
            v-if="canPromptNative"
            type="button"
            class="btn btn-primary btn-sm"
            @click="installApp"
          >
            {{ t.installApp }}
          </button>
          <button
            type="button"
            class="btn btn-sm"
            :aria-label="plan.theme === 'light' ? t.themeToDark : t.themeToLight"
            :title="plan.theme === 'light' ? t.themeToDark : t.themeToLight"
            @click="onToggleTheme"
          >
            <!-- Moon icon when light (switch to dark) -->
            <svg
              v-if="plan.theme === 'light'"
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
            <!-- Sun icon when dark (switch to light) -->
            <svg
              v-else
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
          </button>
        </div>
      </div>

      <nav class="topbar-nav" :aria-label="t.nav.primaryAria">
        <div class="topbar-nav-group">
          <NuxtLink :to="localePath('/')" class="nav-link" exact-active-class="router-link-active">{{ t.nav.today }}</NuxtLink>
          <NuxtLink :to="localePath('/read')" class="nav-link">{{ t.nav.read }}</NuxtLink>
          <NuxtLink :to="localePath('/dhikr')" class="nav-link">{{ t.nav.dhikr }}</NuxtLink>
        </div>
        <div class="topbar-nav-group topbar-nav-group--right">
          <NuxtLink :to="localePath('/plan')" class="nav-link">{{ t.nav.plan }}</NuxtLink>
          <NuxtLink :to="localePath('/prayer')" class="nav-link">{{ t.nav.prayer }}</NuxtLink>
        </div>
      </nav>
    </header>

    <!-- 3-Second Delayed PWA Install Overlay Modal -->
    <div
      v-if="showInstallBanner"
      class="pwa-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
      @click.self="dismissBanner"
    >
      <div class="pwa-modal-card stack">
        <button
          type="button"
          class="pwa-modal-close"
          :aria-label="t.closeInstallPrompt"
          @click="dismissBanner"
        >
          ×
        </button>

        <div class="stack" style="gap: var(--space-xs); padding-right: var(--space-xl);">
          <h2 id="pwa-install-title" style="font-size: var(--text-title);">{{ t.installModalTitle }}</h2>
          <p class="muted">
            {{ t.installModalBody }}
          </p>
        </div>

        <div class="row">
          <button type="button" class="btn btn-primary" style="width: 100%;" @click="installApp">
            {{ t.installModalBtn }}
          </button>
        </div>
      </div>
    </div>

    <main>
      <NuxtPage />
    </main>

    <!-- Persistent Bottom Audio Player (stays active across page switches) -->
    <GlobalAudioBar />

    <!-- Native-feel Mobile Bottom Tab Bar -->
    <nav class="mobile-tabbar" :aria-label="t.nav.mobileAria">
      <NuxtLink :to="localePath('/')" class="mobile-tab" exact-active-class="router-link-active">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        </svg>
        <span>{{ t.nav.mobileToday }}</span>
      </NuxtLink>

      <NuxtLink :to="localePath('/read')" class="mobile-tab">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2 5a2 2 0 0 1 2-2h6a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4a2 2 0 0 1-2-2z" />
          <path d="M22 5a2 2 0 0 0-2-2h-6a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h7a2 2 0 0 0 2-2z" />
        </svg>
        <span>{{ t.nav.mobileRead }}</span>
      </NuxtLink>

      <NuxtLink :to="localePath('/dhikr')" class="mobile-tab">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l2.5 2.5" />
        </svg>
        <span>{{ t.nav.mobileDhikr }}</span>
      </NuxtLink>

      <NuxtLink :to="localePath('/plan')" class="mobile-tab">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h10" />
        </svg>
        <span>{{ t.nav.mobileKhatam }}</span>
      </NuxtLink>

      <NuxtLink :to="localePath('/prayer')" class="mobile-tab">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3a7 7 0 0 0 7 7c0 5-3.5 9-7 11-3.5-2-7-6-7-11a7 7 0 0 0 7-7z" />
        </svg>
        <span>{{ t.nav.mobilePrayer }}</span>
      </NuxtLink>
    </nav>
  </div>
</template>
