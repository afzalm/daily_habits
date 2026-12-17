import { fileURLToPath } from 'node:url'

const baseURL = process.env.NUXT_APP_BASE_URL || '/'
const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL || 'https://daily.thauba.com').replace(/\/$/, '')
const gaMeasurementId = process.env.NUXT_PUBLIC_GA_ID || 'G-ZE7QBKT2MP'

const defaultTitle = 'Quran Daily — Daily Quran Khatam, Offline Mushaf, Adhkār & Prayer Times'
const defaultDescription =
  'Calm, free, ad-free offline-first Quran Daily companion. Plan a 30-day or custom Quran Khatam anchored to the 5 daily prayers, read Uthmani or IndoPak Mushaf offline, listen to authentic morning, evening & after-prayer Adhkār, and track Hijri prayer times and Sunnah fasts.'
const ogImageUrl = `${siteUrl}/og-image.png`

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: 'Quran Daily',
      alternateName: ['Khatam & Wird', 'Quran Daily Khatam'],
      url: `${siteUrl}/`,
      description: defaultDescription,
      inLanguage: ['en', 'ar'],
    },
    {
      '@type': 'WebApplication',
      '@id': `${siteUrl}/#app`,
      name: 'Quran Daily',
      alternateName: 'Khatam & Wird',
      url: `${siteUrl}/`,
      description: defaultDescription,
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript. Installable as a Progressive Web App (PWA) for offline use.',
      isAccessibleForFree: true,
      inLanguage: ['en', 'ar'],
      image: ogImageUrl,
      screenshot: ogImageUrl,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      featureList: [
        'Prayer-anchored daily Quran Khatam planner (30-day, 15-day, 60-day, or custom pages per day)',
        'Full 604-page offline Mushaf in Uthmani Hafs and IndoPak Nastaleeq scripts',
        'Authentic Hisn al-Muslim morning, evening, and after-prayer Adhkar with HD audio and Play All mode',
        'Accurate local prayer times, next prayer countdown, Hijri calendar, and Sunnah fasting reminders',
        'Qari recitation audio player and offline-first Progressive Web App support',
        'Free, private, and completely ad-free with local device storage',
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${siteUrl}/#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is Quran Daily?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Quran Daily (daily.thauba.com) is a free, ad-free, offline-first web and installable mobile app for completing a Quran Khatam through prayer-anchored daily reading, reading the full 604-page Uthmani or IndoPak Mushaf, reciting morning, evening, and after-prayer Adhkar with audio, and checking local Islamic prayer times and Hijri dates.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does the 30-day Quran Khatam planner work?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Quran Daily divides the 604-page Mushaf into manageable daily targets (such as 20 pages per day, or 4 pages after each of the 5 daily prayers) so you can finish the entire Quran in 30 days, or customize your pace to 15 days, 60 days, or any daily page goal.',
          },
        },
        {
          '@type': 'Question',
          name: 'Does Quran Daily work offline without internet?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Quran Daily is built as an offline-first Progressive Web App (PWA). The full Quran text, Arabic fonts, Adhkar, and cached audio work offline once loaded, and all reading progress stays privately on your device.',
          },
        },
        {
          '@type': 'Question',
          name: 'Which Adhkar and Quran scripts are included?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Quran Daily includes both Uthmani (Madani Hafs) and IndoPak (Nastaleeq) Mushaf scripts, along with verified morning Adhkar, evening Adhkar, after-prayer Dhikr, and Khatam dua with Arabic text, transliteration, English translation, Hadith references, tap counters, and audio playback.',
          },
        },
      ],
    },
  ],
}

export default defineNuxtConfig({
  compatibilityDate: '2026-09-01',
  devtools: { enabled: false },
  telemetry: false,
  ssr: true,
  modules: ['@vite-pwa/nuxt'],
  css: [
    '~/assets/css/main.css',
  ],
  alias: {
    '~/': fileURLToPath(new URL('./app/', import.meta.url)),
  },
  runtimeConfig: {
    public: {
      siteUrl,
    },
  },
  app: {
    baseURL,
    head: {
      htmlAttrs: {
        lang: 'en',
        dir: 'ltr',
        'data-theme': 'light',
      },
      title: defaultTitle,
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'application-name', content: 'Quran Daily' },
        { name: 'apple-mobile-web-app-title', content: 'Quran Daily' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'theme-color', content: '#f6f3e8' },
        { name: 'description', content: defaultDescription },
        {
          name: 'keywords',
          content:
            'Quran Daily, Quran Khatam, daily Quran reading, 30 day Quran plan, Khatam planner, offline Mushaf, Uthmani Mushaf, IndoPak Mushaf, Nastaleeq Quran, daily Wird, Hisn al-Muslim, morning Adhkar, evening Adhkar, after prayer Dhikr, Adhkar audio, Islamic prayer times, Salah times, Hijri calendar, Sunnah fasting, Ramadan Quran tracker, free ad-free Quran app, Quran PWA',
        },
        { name: 'author', content: 'Quran Daily' },
        {
          name: 'robots',
          content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
        },
        // Open Graph (WhatsApp, Facebook, LinkedIn, Telegram, iMessage)
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Quran Daily' },
        { property: 'og:locale', content: 'en_US' },
        { property: 'og:title', content: 'Quran Daily — Daily Quran Khatam, Offline Mushaf & Adhkār' },
        {
          property: 'og:description',
          content:
            'Free, ad-free & offline-first Quran Daily companion. Finish your Khatam with prayer-anchored pacing, read Uthmani or IndoPak Mushaf, listen to morning & evening Adhkār, and track prayer times.',
        },
        { property: 'og:url', content: `${siteUrl}/` },
        { property: 'og:image', content: ogImageUrl },
        { property: 'og:image:secure_url', content: ogImageUrl },
        { property: 'og:image:type', content: 'image/png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        {
          property: 'og:image:alt',
          content: 'Quran Daily — Daily Quran Khatam planner, offline Mushaf, Adhkār audio & prayer times',
        },
        // Twitter / X Card
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'Quran Daily — Daily Quran Khatam, Offline Mushaf & Adhkār' },
        {
          name: 'twitter:description',
          content:
            'Free, ad-free & offline-first Quran Daily companion for Khatam planning, Uthmani & IndoPak Mushaf reading, Adhkār audio, and prayer times.',
        },
        { name: 'twitter:image', content: ogImageUrl },
        {
          name: 'twitter:image:alt',
          content: 'Quran Daily — Daily Quran Khatam planner, offline Mushaf, Adhkār audio & prayer times',
        },
      ],
      link: [
        { rel: 'icon', href: `${baseURL}icon.svg`, type: 'image/svg+xml' },
        { rel: 'icon', href: `${baseURL}icon-192.png`, type: 'image/png', sizes: '192x192' },
        { rel: 'apple-touch-icon', href: `${baseURL}apple-touch-icon.png` },
        { rel: 'preconnect', href: 'https://api.fontshare.com' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://api.fontshare.com/v2/css?f[]=chillax@500,600&display=swap',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Amiri+Quran&family=Noto+Naskh+Arabic:wght@400;600;700&family=Noto+Sans+Malayalam:wght@400;500;600;700&family=Scheherazade+New:wght@400;700&display=swap',
        },
      ],
      script: [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify(structuredData),
        },
        {
          innerHTML: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;if(!/^(localhost|127\\.0\\.0\\.1|0\\.0\\.0\\.0|\\[::1\\])$/.test(location.hostname)&&!location.hostname.endsWith('.local')){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}';document.head.appendChild(s);gtag('js',new Date());gtag('config','${gaMeasurementId}');}`,
        },
        {
          innerHTML: `window.__pwaPrompt = null;\nwindow.addEventListener('beforeinstallprompt', function(e) { e.preventDefault(); window.__pwaPrompt = e; });`,
        },
      ],
    },
  },
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      id: baseURL,
      name: 'Quran Daily',
      short_name: 'Quran Daily',
      description:
        'Offline-first Quran Daily companion for Khatam planning, Mushaf reading, Adhkar with audio, and prayer times.',
      theme_color: '#f6f3e8',
      background_color: '#f6f3e8',
      display: 'standalone',
      orientation: 'portrait-primary',
      categories: ['lifestyle', 'education', 'books'],
      start_url: baseURL,
      scope: baseURL,
      icons: [
        {
          src: `${baseURL}icon-192.png`,
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: `${baseURL}icon-512.png`,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: `${baseURL}icon-512.png`,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    workbox: {
      navigateFallback: undefined,
      globPatterns: ['**/*.{js,css,html,svg,png,woff2,json,wasm,mjs}'],
      maximumFileSizeToCacheInBytes: 35 * 1024 * 1024,
      runtimeCaching: [
        {
          urlPattern: /\/audio\/dhikr\/.*\.mp3$/,
          handler: 'CacheFirst',
          options: {
            cacheName: 'khatam-dhikr-audio-v1',
            expiration: {
              maxEntries: 80,
              maxAgeSeconds: 60 * 60 * 24 * 90,
            },
          },
        },
      ],
    },
  },
})
