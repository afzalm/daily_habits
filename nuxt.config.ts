import { fileURLToPath } from 'node:url'

const baseURL = process.env.NUXT_APP_BASE_URL || '/'
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || 'https://daily.thauba.com'
const gaMeasurementId = process.env.NUXT_PUBLIC_GA_ID || 'G-ZE7QBKT2MP'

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
      title: 'Quran Daily — Daily Quran Khatam, Prayer Rhythm & Adhkar',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'theme-color', content: '#f6f3e8' },
        {
          name: 'description',
          content: 'Calm, offline-first Quran Khatam and daily Wird companion with prayer-anchored pacing, Hijri calendar context, and morning, evening, and after-prayer Adhkar.',
        },
      ],
      link: [
        { rel: 'icon', href: `${baseURL}icon.svg`, type: 'image/svg+xml' },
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
          href: 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Amiri+Quran&family=Noto+Naskh+Arabic:wght@400;600;700&family=Scheherazade+New:wght@400;700&display=swap',
        },
      ],
      script: [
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
      description: 'Offline-first Quran Khatam, prayer rhythm, and daily Adhkar companion.',
      theme_color: '#f6f3e8',
      background_color: '#f6f3e8',
      display: 'standalone',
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
