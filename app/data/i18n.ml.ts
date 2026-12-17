import type { CalculationMethodKey, KhatamPacePreset, MushafFont, MushafStyle, PrayerKey } from '~/types/khatam'

export interface AppStrings {
  brand: string
  switchLangLabel: string
  switchLangAria: string
  themeToDark: string
  themeToLight: string
  installApp: string
  installModalTitle: string
  installModalBody: string
  installModalBtn: string
  closeInstallPrompt: string
  nav: {
    today: string
    read: string
    dhikr: string
    plan: string
    prayer: string
    mobileToday: string
    mobileRead: string
    mobileDhikr: string
    mobileKhatam: string
    mobilePrayer: string
    primaryAria: string
    mobileAria: string
  }
  prayers: Record<PrayerKey, string>
  prayerIn: (label: string, countdown: string) => string
  nextPrayerLine: (city: string, label: string, time: string, countdown: string) => string
  audioBar: {
    ariaLabel: string
    dailyAdhkar: string
    quranRecitation: string
    quranRecitationAyah: (ayah: string) => string
    playAllRepeat: (cur: number, target: number) => string
    playingAdhkar: string
    mushafPage: (page: number) => string
    listenAlong: string
    stop: string
  }
  home: {
    khatamCompleteBadge: string
    pagesOf604: (done: number, total: number) => string
    khatamCompletedTitle: string
    khatamCompletedLead: string
    stopDua: string
    listenDua: string
    logKhatamNext: string
    percentComplete: (pct: number) => string
    heroTitle: string
    heroLead: string
    pagesLeftToday: (rem: number, target: number) => string
    todayGoalComplete: (target: number) => string
    pagesReadOfTotal: (done: number, total: number) => string
    daysRemaining: (days: number) => string
    openPace: string
    openTodaysPortion: string
    markPagesDone: (n: number) => string
    fastPrepareTonight: string
    fastToday: string
    fastSeason: string
    prayerRhythmTitle: string
    pagesPerPrayer: (n: number) => string
    timesAndFasting: string
    done: string
    pagesCount: (n: number) => string
    statusCurrent: string
    statusPassed: string
    statusUpcoming: string
    dhikrMorning: string
    dhikrEvening: string
    dhikrBedtime: string
    dhikrAfterPrayer: string
    doneOfTotal: (done: number, total: number) => string
    dhikrCardDesc: string
    openDhikr: (label: string) => string
    morningAdhkar: string
    afterPrayer: string
    frequentSurahs: string
    offlineMushaf: string
    frequentSurahsDesc: string
    statPagesToday: string
    statCurrentPage: string
    statPrayersChecked: string
    adjustKhatamPlan: string
  }
  read: {
    srHeading: string
    juzLabel: (n: number) => string
    pageLabel: (n: number) => string
    pagesRangeLabel: (a: number, b: number) => string
    portionBadge: (cur: number, total: number) => string
    indexBtn: string
    audioBtn: string
    styleBtn: string
    decreaseFontAria: string
    increaseFontAria: string
    searchLabel: string
    searchPlaceholder: string
    jumpSurah: string
    jumpJuz: string
    juzOption: (n: number) => string
    pagesPerView: string
    bookView1: string
    nPagesOption: (n: number) => string
    readingModeAria: string
    calmRead: string
    listenAlong: string
    voiceFollow: string
    stopAudio: string
    playPage: string
    selectQariAria: string
    playbackSpeedAria: string
    recitingAyah: (key: string) => string
    tapAyahHint: string
    pauseVoice: string
    startVoice: string
    calmHint: string
    scriptLabel: string
    uthmaniMadani: string
    indopak: string
    fontLabel: string
    mushafLookLabel: string
    openingPage: string
    retry: string
    afterAnNas: string
    stop: string
    listen: string
    meaningUnavailable: string
    playingWord: string
    pronounce: string
    close: string
    previous: string
    nextPage: string
    markRead: (pagesLabel: string) => string
    markedComplete: (pagesLabel: string) => string
    styles: Record<MushafStyle, string>
    fonts: Record<MushafFont, string>
  }
  dhikr: {
    title: string
    subtitle: string
    stopAll: (cur: number, target: number) => string
    continueAll: (cur: number, target: number) => string
    playFromStart: string
    playAll: string
    resetSet: string
    searchLabel: string
    searchPlaceholder: string
    tabs: {
      morning: string
      evening: string
      afterPrayer: string
      bedtime: string
      sunnahHabits: string
    }
    openAfterAnNas: string
    voiceLabel: (label: string) => string
    noMatches: (q: string) => string
  }
  plan: {
    title: string
    subtitle: string
    presets: Record<KhatamPacePreset, string>
    customPagesLabel: string
    apply: string
    splitTitle: string
    splitDesc: (perDay: number, perPrayer: number) => string
    enabled: string
    off: string
    bookmarkLabel: string
    moveBookmark: string
    logTitle: string
    completedCount: (n: number) => string
    khatamDuaLink: string
    emptyLog: string
    colKhatam: string
    colStarted: string
    colCompleted: string
    colDays: string
    colPace: string
  }
  prayer: {
    title: string
    settings: string
    close: string
    settingsTitle: string
    savedLocation: (city: string, lat: number, lon: number) => string
    locating: string
    updateMyLocation: string
    useMyLocation: string
    calcMethodLabel: string
    asrMadhabLabel: string
    madhabShafi: string
    madhabHanafi: string
    calcMethods: Record<CalculationMethodKey, string>
    fastingTitle: string
    fastingSubtitle: string
    remindersOn: string
    remindersOff: string
    colDate: string
    colHijri: string
    colSunnahFast: string
    todayBadge: string
    tomorrowBadge: string
    noUpcomingFasts: string
  }
  seo: {
    homeTitle: string
    homeDesc: string
    readTitle: string
    readDesc: string
    dhikrTitle: string
    dhikrDesc: string
    planTitle: string
    planDesc: string
    prayerTitle: string
    prayerDesc: string
  }
}

export const EN_STRINGS: AppStrings = {
  brand: 'Quran Daily',
  switchLangLabel: 'മലയാളം',
  switchLangAria: 'Switch to Malayalam',
  themeToDark: 'Switch to dark theme',
  themeToLight: 'Switch to light theme',
  installApp: 'Install App',
  installModalTitle: 'Install Quran Daily',
  installModalBody:
    'Add to your home screen for full-screen offline Mushaf reading, Adhkār audio, and prayer times.',
  installModalBtn: 'Install',
  closeInstallPrompt: 'Close install prompt',
  nav: {
    today: 'Today',
    read: 'Read Mushaf',
    dhikr: 'Daily Dhikr',
    plan: 'Khatam Plan',
    prayer: 'Prayer & Fasting',
    mobileToday: 'Today',
    mobileRead: 'Read',
    mobileDhikr: 'Dhikr',
    mobileKhatam: 'Khatam',
    mobilePrayer: 'Prayer',
    primaryAria: 'Primary',
    mobileAria: 'Mobile navigation',
  },
  prayers: {
    fajr: 'Fajr',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
  },
  prayerIn: (label, countdown) => `${label} in ${countdown}`,
  nextPrayerLine: (city, label, time, countdown) => `${city}: Next is ${label} at ${time} (${countdown})`,
  audioBar: {
    ariaLabel: 'Audio player',
    dailyAdhkar: 'Daily Adhkār',
    quranRecitation: 'Quran Recitation',
    quranRecitationAyah: (ayah) => `Quran Recitation · Ayah ${ayah}`,
    playAllRepeat: (cur, target) => `Play All · Repeat ${cur} of ${target}`,
    playingAdhkar: 'Playing Adhkār',
    mushafPage: (page) => `Mushaf Page ${page}`,
    listenAlong: 'Listen Along',
    stop: 'Stop',
  },
  home: {
    khatamCompleteBadge: 'Khatam Complete',
    pagesOf604: (done, total) => `${done} / ${total} pages`,
    khatamCompletedTitle: 'Alḥamdulillāh: Khatam Completed',
    khatamCompletedLead:
      'You have reached Sūrah An-Nās. Recite Duʿāʾ Khatm al-Qurʾān and record this completion in your Khatam log.',
    stopDua: 'Stop Duʿāʾ',
    listenDua: 'Listen to Duʿāʾ',
    logKhatamNext: 'Log Khatam & Start Next',
    percentComplete: (pct) => `${pct}% complete`,
    heroTitle: 'Daily Tilāwa & Adhkār',
    heroLead: 'Daily Quran Recitation & Prayers',
    pagesLeftToday: (rem, target) => `${rem} of ${target} pages left for today’s Khatam target.`,
    todayGoalComplete: (target) =>
      `Today’s ${target}-page goal is complete. Keep reading at your own pace whenever you wish.`,
    pagesReadOfTotal: (done, total) => `${done} / ${total} pages read`,
    daysRemaining: (days) => `${days} days remaining at current pace`,
    openPace: 'Open pace',
    openTodaysPortion: 'Open Today’s Portion',
    markPagesDone: (n) => `Mark ${n} ${n === 1 ? 'Page' : 'Pages'} Done`,
    fastPrepareTonight: 'Prepare Tonight',
    fastToday: 'Fast Today',
    fastSeason: 'Sunnah Season',
    prayerRhythmTitle: 'Prayer Rhythm',
    pagesPerPrayer: (n) => `${n} pages per prayer`,
    timesAndFasting: 'Times & Fasting',
    done: 'Done',
    pagesCount: (n) => `${n} ${n === 1 ? 'page' : 'pages'}`,
    statusCurrent: 'Current',
    statusPassed: 'Passed',
    statusUpcoming: 'Upcoming',
    dhikrMorning: 'Morning Adhkār',
    dhikrEvening: 'Evening Adhkār',
    dhikrBedtime: 'Before Sleep Adhkār',
    dhikrAfterPrayer: 'After-Prayer Adhkār',
    doneOfTotal: (done, total) => `${done} / ${total} done`,
    dhikrCardDesc:
      'Surfaced for your current prayer window. Tap through authentic morning, evening, and after-prayer Adhkār offline.',
    openDhikr: (label) => `Open ${label}`,
    morningAdhkar: 'Morning Adhkār',
    afterPrayer: 'After Prayer',
    frequentSurahs: 'Frequent Surahs',
    offlineMushaf: 'Offline Mushaf',
    frequentSurahsDesc: 'Pre-bundled from Quran Foundation for instant reading with zero network requests.',
    statPagesToday: 'Pages read today',
    statCurrentPage: 'Current Mushaf page',
    statPrayersChecked: 'Prayer portions checked',
    adjustKhatamPlan: 'Adjust Khatam Plan',
  },
  read: {
    srHeading: 'Read Quran Mushaf',
    juzLabel: (n) => `Juz ${n}`,
    pageLabel: (n) => `Page ${n}`,
    pagesRangeLabel: (a, b) => (a === b ? `Page ${a}` : `Pages ${a}–${b}`),
    portionBadge: (cur, total) => `Portion ${cur}/${total}`,
    indexBtn: 'Index',
    audioBtn: 'Audio',
    styleBtn: 'Style',
    decreaseFontAria: 'Decrease Arabic font size',
    increaseFontAria: 'Increase Arabic font size',
    searchLabel: 'Search Surah, page, or Duʿāʾ Khatm al-Qurʾān',
    searchPlaceholder: 'Search Surah, page number, or Duʿāʾ Khatm al-Qurʾān…',
    jumpSurah: 'Jump to Surah',
    jumpJuz: 'Jump to Juz',
    juzOption: (n) => `Juz ${n}`,
    pagesPerView: 'Pages per view',
    bookView1: '1 page (Book view)',
    nPagesOption: (n) => `${n} pages`,
    readingModeAria: 'Reading mode',
    calmRead: 'Calm Read',
    listenAlong: 'Listen Along',
    voiceFollow: 'Voice Follow',
    stopAudio: 'Stop Audio',
    playPage: 'Play Page',
    selectQariAria: 'Select Qari',
    playbackSpeedAria: 'Playback speed',
    recitingAyah: (key) => `Reciting ${key}`,
    tapAyahHint: 'Tap any ayah number to play from there.',
    pauseVoice: 'Pause Voice Follow',
    startVoice: 'Start Voice Follow',
    calmHint: 'Tap any Arabic word on the page to hear its pronunciation and meaning, or tap an ayah medallion to listen.',
    scriptLabel: 'Script',
    uthmaniMadani: 'Uthmani (Madani)',
    indopak: 'IndoPak',
    fontLabel: 'Calligraphic Font',
    mushafLookLabel: 'Mushaf Look',
    openingPage: 'Opening Mushaf page…',
    retry: 'Retry',
    afterAnNas: 'After Sūrah An-Nās',
    stop: 'Stop',
    listen: 'Listen',
    meaningUnavailable: 'Meaning unavailable',
    playingWord: 'Playing…',
    pronounce: 'Pronounce',
    close: 'Close',
    previous: 'Previous',
    nextPage: 'Next Page',
    markRead: (pagesLabel) => `Mark ${pagesLabel} Read`,
    markedComplete: (pagesLabel) => `Marked ${pagesLabel} complete.`,
    styles: {
      madani: 'Madani Paper',
      parchment: 'Classic Parchment',
      indopak: 'IndoPak Framed',
      night: 'Night Sanctuary',
    },
    fonts: {
      scheherazade: 'Scheherazade New (Default)',
      uthmani: 'KFGQPC Uthmanic Hafs (Madani)',
      indopak: 'IndoPak Nastaleeq (15-Line)',
      'amiri-quran': 'Amiri Quran',
      'noto-naskh': 'Noto Naskh Arabic',
    },
  },
  dhikr: {
    title: 'Daily Adhkār',
    subtitle: 'Tap any card as you recite. Counts reset gently each morning.',
    stopAll: (cur, target) => `Stop All (${cur}/${target})`,
    continueAll: (cur, target) => `Continue (${cur}/${target})`,
    playFromStart: 'Play from Start',
    playAll: 'Play All',
    resetSet: 'Reset Set',
    searchLabel: 'Search Adhkār and Duʿāʾ',
    searchPlaceholder: 'Search Adhkār, Āyat al-Kursī, sleep, or Duʿāʾ Khatm al-Qurʾān…',
    tabs: {
      morning: 'Morning (Ṣabāḥ)',
      evening: 'Evening (Masāʾ)',
      afterPrayer: 'After Prayer',
      bedtime: 'Before Sleep',
      sunnahHabits: 'Sunnah Habits',
    },
    openAfterAnNas: 'Open After Sūrah An-Nās',
    voiceLabel: (label) => `Voice: ${label}`,
    noMatches: (q) => `No matching Adhkār found for "${q}".`,
  },
  plan: {
    title: 'Khatam Plan',
    subtitle:
      'Choose a steady rhythm from Al-Fātiḥah to An-Nās. Missed days never punish you; your bookmark simply continues from where you left off.',
    presets: {
      '15d': '15 Days',
      '30d': '30 Days',
      '60d': '60 Days',
      custom: 'Custom',
      open: 'Open Pace',
    },
    customPagesLabel: 'Pages per day (1–120)',
    apply: 'Apply',
    splitTitle: 'Split daily target across the 5 prayers',
    splitDesc: (perDay, perPrayer) => `Currently ${perDay} pages per day (${perPrayer} pages around each prayer).`,
    enabled: 'Enabled',
    off: 'Off',
    bookmarkLabel: 'Current Mushaf bookmark (Page 1–604)',
    moveBookmark: 'Move Bookmark',
    logTitle: 'Khatam Log',
    completedCount: (n) => `${n} completed`,
    khatamDuaLink: 'Duʿāʾ Khatm al-Qurʾān',
    emptyLog:
      'Your completed Khatams will be recorded here once you reach Sūrah An-Nās (Page 604), where Duʿāʾ Khatm al-Qurʾān awaits.',
    colKhatam: 'Khatam',
    colStarted: 'Started',
    colCompleted: 'Completed',
    colDays: 'Days',
    colPace: 'Pace',
  },
  prayer: {
    title: 'Prayer Times',
    settings: 'Settings',
    close: 'Close',
    settingsTitle: 'Prayer Settings',
    savedLocation: (city, lat, lon) =>
      `Saved: ${city} (${lat}, ${lon}). Calculated offline with zero API calls.`,
    locating: 'Locating…',
    updateMyLocation: 'Update My Location',
    useMyLocation: 'Use My Location',
    calcMethodLabel: 'Calculation Method',
    asrMadhabLabel: 'Asr Juristic Method',
    madhabShafi: 'Standard (Shafiʿī, Mālikī, Ḥanbalī)',
    madhabHanafi: 'Ḥanafī',
    calcMethods: {
      MuslimWorldLeague: 'Muslim World League',
      UmmAlQura: 'Umm al-Qura (Makkah)',
      Karachi: 'University of Islamic Sciences, Karachi',
      Egyptian: 'Egyptian General Authority',
      NorthAmerica: 'ISNA (North America)',
      Dubai: 'Dubai',
      Singapore: 'Singapore / MUIS',
      MoonsightingCommittee: 'Moonsighting Committee',
    },
    fastingTitle: 'Sunnah & Nafl Fasting Calendar',
    fastingSubtitle:
      'Reminds you a day prior on Sundays (for Monday), Wednesdays (for Thursday), the 12th (for Ayyām al-Bīḍ), and major Sunnah days like ʿArafah and ʿĀshūrāʾ.',
    remindersOn: 'Reminders On',
    remindersOff: 'Reminders Off',
    colDate: 'Date',
    colHijri: 'Hijri',
    colSunnahFast: 'Sunnah Fast',
    todayBadge: 'Today',
    tomorrowBadge: 'Tomorrow',
    noUpcomingFasts: 'No upcoming Nafl fast days in the next 14 days.',
  },
  seo: {
    homeTitle: 'Quran Daily — Daily Quran Khatam, Prayer Rhythm & Adhkar',
    homeDesc:
      'Calm, offline-first Quran Khatam and daily Wird companion with prayer-anchored pacing, Hijri calendar context, and morning, evening, and after-prayer Adhkar.',
    readTitle: 'Read Offline Mushaf — Quran Daily (Uthmani & IndoPak)',
    readDesc:
      'Read the full 604-page Quran offline in Uthmani (Madani Hafs) or IndoPak (Nastaleeq) script with Qari recitation audio and calm paper themes.',
    dhikrTitle: 'Daily Adhkār & Hisn al-Muslim Audio — Quran Daily',
    dhikrDesc:
      'Recite and listen to authentic morning Adhkār, evening Adhkār, after-prayer Dhikr, and Khatam Duā with Arabic text, transliteration, English translation, Hadith references, and Play All audio.',
    planTitle: 'Quran Khatam Planner (30-Day & Custom) — Quran Daily',
    planDesc:
      'Plan a 30-day, 15-day, 60-day, or custom Quran Khatam anchored to the 5 daily prayers. Track pages per prayer, bookmarks, and completed Khatams offline.',
    prayerTitle: 'Prayer Times, Hijri Calendar & Sunnah Fasting — Quran Daily',
    prayerDesc:
      'Check accurate local Islamic prayer times (Fajr, Dhuhr, Asr, Maghrib, Isha), live next-prayer countdown, Hijri calendar date, and upcoming Sunnah fasting days.',
  },
}

export const ML_STRINGS: AppStrings = {
  brand: 'ഖുർആൻ ഡെയ്‌ലി',
  switchLangLabel: 'English',
  switchLangAria: 'ഇംഗ്ലീഷിലേക്ക് മാറുക',
  themeToDark: 'ഡാർക്ക് തീമിലേക്ക് മാറുക',
  themeToLight: 'ലൈറ്റ് തീമിലേക്ക് മാറുക',
  installApp: 'ആപ്പ് ഇൻസ്റ്റാൾ',
  installModalTitle: 'ഖുർആൻ ഡെയ്‌ലി ഇൻസ്റ്റാൾ ചെയ്യുക',
  installModalBody:
    'ഓഫ്‌ലൈൻ മുസ്ഹഫ് പാരായണം, ദിക്ർ ഓഡിയോ, നമസ്കാര സമയം എന്നിവയ്ക്കായി ഹോം സ്ക്രീനിൽ ചേർക്കുക.',
  installModalBtn: 'ഇൻസ്റ്റാൾ ചെയ്യുക',
  closeInstallPrompt: 'അടയ്ക്കുക',
  nav: {
    today: 'ഇന്ന്',
    read: 'മുസ്ഹഫ് വായിക്കാം',
    dhikr: 'ദിക്റുകൾ',
    plan: 'ഖത്തം പ്ലാൻ',
    prayer: 'നമസ്കാരവും നോമ്പും',
    mobileToday: 'ഇന്ന്',
    mobileRead: 'വായന',
    mobileDhikr: 'ദിക്ർ',
    mobileKhatam: 'ഖത്തം',
    mobilePrayer: 'നമസ്കാരം',
    primaryAria: 'പ്രധാന നാവിഗേഷൻ',
    mobileAria: 'മൊബൈൽ നാവിഗേഷൻ',
  },
  prayers: {
    fajr: 'ഫജ്ർ',
    dhuhr: 'ളുഹ്ർ',
    asr: 'അസ്ർ',
    maghrib: 'മഗ്‌രിബ്',
    isha: 'ഇശാ',
  },
  prayerIn: (label, countdown) => `${label} · ${countdown}`,
  nextPrayerLine: (city, label, time, countdown) => `${city}: അടുത്തത് ${label} ${time} (${countdown})`,
  audioBar: {
    ariaLabel: 'ഓഡിയോ പ്ലെയർ',
    dailyAdhkar: 'ദിവസേനയുള്ള ദിക്റുകൾ',
    quranRecitation: 'ഖുർആൻ പാരായണം',
    quranRecitationAyah: (ayah) => `ഖുർആൻ പാരായണം · ആയത്ത് ${ayah}`,
    playAllRepeat: (cur, target) => `എല്ലാം കേൾക്കുന്നു · ${cur}/${target}`,
    playingAdhkar: 'ദിക്ർ പാരായണം',
    mushafPage: (page) => `മുസ്ഹഫ് പേജ് ${page}`,
    listenAlong: 'കേട്ട് വായിക്കാം',
    stop: 'നിർത്തുക',
  },
  home: {
    khatamCompleteBadge: 'ഖത്തം പൂർത്തിയായി',
    pagesOf604: (done, total) => `${done} / ${total} പേജുകൾ`,
    khatamCompletedTitle: 'അൽഹംദുലില്ലാഹ്: ഖത്തം പൂർത്തിയായി',
    khatamCompletedLead:
      'സൂറത്ത് അന്നാസ് വരെ പാരായണം പൂർത്തിയാക്കി. ഖത്തമുൽ ഖുർആൻ ദുആ ചൊല്ലി ഈ നേട്ടം രേഖപ്പെടുത്തുക.',
    stopDua: 'ദുആ നിർത്തുക',
    listenDua: 'ദുആ കേൾക്കുക',
    logKhatamNext: 'രേഖപ്പെടുത്തി അടുത്തത് തുടങ്ങുക',
    percentComplete: (pct) => `${pct}% പൂർത്തിയായി`,
    heroTitle: 'ദിവസേനയുള്ള തിലാവത്തും ദിക്റുകളും',
    heroLead: 'നിത്യേനയുള്ള ഖുർആൻ പാരായണവും പ്രാർത്ഥനകളും',
    pagesLeftToday: (rem, target) => `ഇന്നത്തെ ഖത്തം ലക്ഷ്യത്തിൽ ${target}-ൽ ${rem} പേജുകൾ ബാക്കിയുണ്ട്.`,
    todayGoalComplete: (target) =>
      `ഇന്നത്തെ ${target} പേജുകളുടെ ലക്ഷ്യം പൂർത്തിയായി. ഇഷ്ടമുള്ളപ്പോൾ തുടർന്നും പാരായണം ചെയ്യാം.`,
    pagesReadOfTotal: (done, total) => `${done} / ${total} പേജുകൾ വായിച്ചു`,
    daysRemaining: (days) => `നിലവിലെ വേഗതയിൽ ${days} ദിവസം ബാക്കി`,
    openPace: 'സ്വതന്ത്ര വേഗത',
    openTodaysPortion: 'ഇന്നത്തെ ഭാഗം തുറക്കുക',
    markPagesDone: (n) => `${n} ${n === 1 ? 'പേജ്' : 'പേജുകൾ'} പൂർത്തിയാക്കി`,
    fastPrepareTonight: 'ഇന്ന് രാത്രി ഒരുങ്ങുക',
    fastToday: 'ഇന്ന് നോമ്പ്',
    fastSeason: 'സുന്നത്ത് കാലം',
    prayerRhythmTitle: 'നമസ്കാര ക്രമം',
    pagesPerPrayer: (n) => `ഓരോ നമസ്കാരത്തിനും ${n} പേജ്`,
    timesAndFasting: 'സമയവും നോമ്പും',
    done: 'പൂർത്തിയായി',
    pagesCount: (n) => `${n} ${n === 1 ? 'പേജ്' : 'പേജുകൾ'}`,
    statusCurrent: 'ഇപ്പോൾ',
    statusPassed: 'കഴിഞ്ഞു',
    statusUpcoming: 'വരാനിരിക്കുന്നത്',
    dhikrMorning: 'പ്രഭാത ദിക്റുകൾ',
    dhikrEvening: 'പ്രദോഷ ദിക്റുകൾ',
    dhikrBedtime: 'ഉറങ്ങുന്നതിന് മുമ്പുള്ള ദിക്റുകൾ',
    dhikrAfterPrayer: 'നമസ്കാര ശേഷമുള്ള ദിക്റുകൾ',
    doneOfTotal: (done, total) => `${done} / ${total} പൂർത്തിയായി`,
    dhikrCardDesc:
      'ഇപ്പോഴത്തെ സമയത്തിന് അനുയോജ്യമായ ദിക്റുകൾ. പ്രഭാത, പ്രദോഷ, നമസ്കാര ശേഷമുള്ള ദിക്റുകൾ ഓഫ്‌ലൈനായി ചൊല്ലാം.',
    openDhikr: (label) => `${label} തുറക്കുക`,
    morningAdhkar: 'പ്രഭാത ദിക്റുകൾ',
    afterPrayer: 'നമസ്കാര ശേഷം',
    frequentSurahs: 'നിത്യേന ഓതുന്ന സൂറത്തുകൾ',
    offlineMushaf: 'ഓഫ്‌ലൈൻ മുസ്ഹഫ്',
    frequentSurahsDesc: 'ഇന്റർനെറ്റ് ഇല്ലാതെ തന്നെ ഉടൻ വായിക്കാൻ സജ്ജമാക്കിയ ഖുർആൻ സൂറത്തുകൾ.',
    statPagesToday: 'ഇന്ന് വായിച്ച പേജുകൾ',
    statCurrentPage: 'നിലവിലെ മുസ്ഹഫ് പേജ്',
    statPrayersChecked: 'പൂർത്തിയാക്കിയ നമസ്കാര ഭാഗങ്ങൾ',
    adjustKhatamPlan: 'ഖത്തം പ്ലാൻ മാറ്റുക',
  },
  read: {
    srHeading: 'മുസ്ഹഫ് വായിക്കാം',
    juzLabel: (n) => `ജുസ്അ് ${n}`,
    pageLabel: (n) => `പേജ് ${n}`,
    pagesRangeLabel: (a, b) => (a === b ? `പേജ് ${a}` : `പേജ് ${a}–${b}`),
    portionBadge: (cur, total) => `ഭാഗം ${cur}/${total}`,
    indexBtn: 'സൂചിക',
    audioBtn: 'ഓഡിയോ',
    styleBtn: 'ശൈലി',
    decreaseFontAria: 'അറബി ഫോണ്ട് വലുപ്പം കുറയ്ക്കുക',
    increaseFontAria: 'അറബി ഫോണ്ട് വലുപ്പം കൂട്ടുക',
    searchLabel: 'സൂറത്ത്, പേജ്, അല്ലെങ്കിൽ ഖത്തം ദുആ തിരയുക',
    searchPlaceholder: 'സൂറത്ത്, പേജ് നമ്പർ, അല്ലെങ്കിൽ ഖത്തം ദുആ തിരയുക…',
    jumpSurah: 'സൂറത്തിലേക്ക് പോകുക',
    jumpJuz: 'ജുസ്ഇലേക്ക് പോകുക',
    juzOption: (n) => `ജുസ്അ് ${n}`,
    pagesPerView: 'ഒരു കാഴ്ചയിലെ പേജുകൾ',
    bookView1: '1 പേജ് (ബുക്ക് വ്യൂ)',
    nPagesOption: (n) => `${n} പേജുകൾ`,
    readingModeAria: 'വായനാ രീതി',
    calmRead: 'ശാന്ത വായന',
    listenAlong: 'കേട്ട് വായിക്കാം',
    voiceFollow: 'ശബ്ദ പിന്തുടരൽ',
    stopAudio: 'ഓഡിയോ നിർത്തുക',
    playPage: 'പേജ് കേൾക്കുക',
    selectQariAria: 'ഖാരി തിരഞ്ഞെടുക്കുക',
    playbackSpeedAria: 'വേഗത',
    recitingAyah: (key) => `പാരായണം: ${key}`,
    tapAyahHint: 'ഏതെങ്കിലും ആയത്ത് നമ്പറിൽ തൊട്ടാൽ അവിടെ നിന്ന് കേൾക്കാം.',
    pauseVoice: 'ശബ്ദ പിന്തുടരൽ നിർത്തുക',
    startVoice: 'ശബ്ദ പിന്തുടരൽ തുടങ്ങുക',
    calmHint: 'ഉച്ചാരണവും അർത്ഥവും അറിയാൻ ഏതെങ്കിലും അറബി പദത്തിൽ തൊടുക; ആയത്ത് നമ്പറിൽ തൊട്ടാൽ പാരായണം കേൾക്കാം.',
    scriptLabel: 'ലിപി',
    uthmaniMadani: 'ഉസ്മാനി (മദനി)',
    indopak: 'ഇൻഡോ-പാക്',
    fontLabel: 'അറബി ഫോണ്ട്',
    mushafLookLabel: 'മുസ്ഹഫ് തീം',
    openingPage: 'മുസ്ഹഫ് പേജ് തുറക്കുന്നു…',
    retry: 'വീണ്ടും ശ്രമിക്കുക',
    afterAnNas: 'സൂറത്ത് അന്നാസിന് ശേഷം',
    stop: 'നിർത്തുക',
    listen: 'കേൾക്കുക',
    meaningUnavailable: 'അർത്ഥം ലഭ്യമല്ല',
    playingWord: 'കേൾപ്പിക്കുന്നു…',
    pronounce: 'ഉച്ചരിക്കുക',
    close: 'അടയ്ക്കുക',
    previous: 'മുമ്പത്തെ പേജ്',
    nextPage: 'അടുത്ത പേജ്',
    markRead: (pagesLabel) => `${pagesLabel} പൂർത്തിയാക്കി`,
    markedComplete: (pagesLabel) => `${pagesLabel} പൂർത്തിയായതായി അടയാളപ്പെടുത്തി.`,
    styles: {
      madani: 'മദനി പേപ്പർ',
      parchment: 'ക്ലാസിക് പാർച്ച്മെന്റ്',
      indopak: 'ഇൻഡോ-പാക് ഫ്രെയിം',
      night: 'രാത്രി വായന',
    },
    fonts: {
      scheherazade: 'ഷെഹറസാദ് ന്യൂ (സാധാരണ)',
      uthmani: 'ഉസ്മാനി ഹഫ്സ് (മദനി)',
      indopak: 'ഇൻഡോ-പാക് നസ്തലീഖ്',
      'amiri-quran': 'അമീരി ഖുർആൻ',
      'noto-naskh': 'നോട്ടോ നസ്ഖ് അറബി',
    },
  },
  dhikr: {
    title: 'ദിവസേനയുള്ള ദിക്റുകൾ',
    subtitle: 'ഓരോ ദിക്റും ചൊല്ലുമ്പോൾ കാർഡിൽ തൊടുക. എണ്ണം എല്ലാ പ്രഭാതത്തിലും പുതുക്കപ്പെടും.',
    stopAll: (cur, target) => `എല്ലാം നിർത്തുക (${cur}/${target})`,
    continueAll: (cur, target) => `തുടരുക (${cur}/${target})`,
    playFromStart: 'ആദ്യം മുതൽ കേൾക്കുക',
    playAll: 'എല്ലാം കേൾക്കുക',
    resetSet: 'പുനഃക്രമീകരിക്കുക',
    searchLabel: 'ദിക്റുകളും ദുആകളും തിരയുക',
    searchPlaceholder: 'ദിക്റുകൾ, ആയത്തുൽ കുർസി, ഉറക്കം, ഖത്തം ദുആ തിരയുക…',
    tabs: {
      morning: 'പ്രഭാതം (സ്വബാഹ്)',
      evening: 'പ്രദോഷം (മസാഅ്)',
      afterPrayer: 'നമസ്കാര ശേഷം',
      bedtime: 'ഉറങ്ങുന്നതിന് മുമ്പ്',
      sunnahHabits: 'സുന്നത്ത് ശീലങ്ങൾ',
    },
    openAfterAnNas: 'സൂറത്ത് അന്നാസിന് ശേഷം തുറക്കുക',
    voiceLabel: (label) => `ശബ്ദം: ${label}`,
    noMatches: (q) => `"${q}" എന്നതിന് അനുയോജ്യമായ ദിക്റുകൾ കണ്ടെത്തിയില്ല.`,
  },
  plan: {
    title: 'ഖത്തം പ്ലാൻ',
    subtitle:
      'അൽ-ഫാത്തിഹ മുതൽ അന്നാസ് വരെ സ്ഥിരമായ ഒരു വായനാ ക്രമം തിരഞ്ഞെടുക്കുക. ഏതെങ്കിലും ദിവസം മുടങ്ങിയാലും നിങ്ങളുടെ ബുക്ക്മാർക്ക് നിർത്തിയ ഇടത്തുനിന്ന് തുടരാം.',
    presets: {
      '15d': '15 ദിവസം',
      '30d': '30 ദിവസം',
      '60d': '60 ദിവസം',
      custom: 'ഇഷ്ടാനുസരണം',
      open: 'സ്വതന്ത്ര വേഗത',
    },
    customPagesLabel: 'ദിവസേനയുള്ള പേജുകൾ (1–120)',
    apply: 'സേവ് ചെയ്യുക',
    splitTitle: 'ദിവസേനയുള്ള ലക്ഷ്യം 5 നമസ്കാരങ്ങളായി വിഭജിക്കുക',
    splitDesc: (perDay, perPrayer) => `നിലവിൽ ദിവസം ${perDay} പേജുകൾ (ഓരോ നമസ്കാരത്തിനും ${perPrayer} പേജ്).`,
    enabled: 'സജീവം',
    off: 'ഓഫ്',
    bookmarkLabel: 'നിലവിലെ മുസ്ഹഫ് ബുക്ക്മാർക്ക് (പേജ് 1–604)',
    moveBookmark: 'ബുക്ക്മാർക്ക് മാറ്റുക',
    logTitle: 'ഖത്തം രേഖകൾ',
    completedCount: (n) => `${n} പൂർത്തിയായി`,
    khatamDuaLink: 'ഖത്തമുൽ ഖുർആൻ ദുആ',
    emptyLog:
      'സൂറത്ത് അന്നാസ് (പേജ് 604) വരെ വായന പൂർത്തിയാക്കുമ്പോൾ നിങ്ങളുടെ ഖത്തം വിവരങ്ങൾ ഇവിടെ രേഖപ്പെടുത്തപ്പെടും.',
    colKhatam: 'ഖത്തം',
    colStarted: 'തുടങ്ങിയത്',
    colCompleted: 'പൂർത്തിയായത്',
    colDays: 'ദിവസങ്ങൾ',
    colPace: 'വേഗത',
  },
  prayer: {
    title: 'നമസ്കാര സമയം',
    settings: 'ക്രമീകരണം',
    close: 'അടയ്ക്കുക',
    settingsTitle: 'നമസ്കാര സമയ ക്രമീകരണം',
    savedLocation: (city, lat, lon) =>
      `സ്ഥലം: ${city} (${lat}, ${lon}). ഇന്റർനെറ്റ് ഇല്ലാതെ ഓഫ്‌ലൈനായി കണക്കാക്കുന്നു.`,
    locating: 'സ്ഥലം കണ്ടെത്തുന്നു…',
    updateMyLocation: 'എന്റെ സ്ഥലം പുതുക്കുക',
    useMyLocation: 'എന്റെ സ്ഥലം ഉപയോഗിക്കുക',
    calcMethodLabel: 'കണക്കുകൂട്ടൽ രീതി',
    asrMadhabLabel: 'അസ്ർ മദ്ഹബ്',
    madhabShafi: 'സാധാരണം (ശാഫിഈ, മാലികി, ഹമ്പലി)',
    madhabHanafi: 'ഹനഫി',
    calcMethods: {
      MuslimWorldLeague: 'മുസ്‌ലിം വേൾഡ് ലീഗ്',
      UmmAlQura: 'ഉമ്മുൽ ഖുറാ (മക്ക)',
      Karachi: 'കറാച്ചി ഇസ്‌ലാമിക് യൂണിവേഴ്സിറ്റി',
      Egyptian: 'ഈജിപ്ഷ്യൻ ജനറൽ അതോറിറ്റി',
      NorthAmerica: 'ഇസ്ന (നോർത്ത് അമേരിക്ക)',
      Dubai: 'ദുബായ്',
      Singapore: 'സിംഗപ്പൂർ / മുയിസ്',
      MoonsightingCommittee: 'മൂൺസൈറ്റിംഗ് കമ്മിറ്റി',
    },
    fastingTitle: 'സുന്നത്ത് & നഫ്ൽ നോമ്പ് കലണ്ടർ',
    fastingSubtitle:
      'തിങ്കൾ, വ്യാഴം നോമ്പുകൾക്കും അയ്യാമുൽ ബീള് (13, 14, 15), അറഫ, ആശൂറാഅ് തുടങ്ങിയ പ്രധാന സുന്നത്ത് നോമ്പുകൾക്കും ഒരു ദിവസം മുമ്പ് ഓർമ്മിപ്പിക്കുന്നു.',
    remindersOn: 'ഓർമ്മപ്പെടുത്തൽ ഓൺ',
    remindersOff: 'ഓർമ്മപ്പെടുത്തൽ ഓഫ്',
    colDate: 'തീയതി',
    colHijri: 'ഹിജ്റ',
    colSunnahFast: 'സുന്നത്ത് നോമ്പ്',
    todayBadge: 'ഇന്ന്',
    tomorrowBadge: 'നാളെ',
    noUpcomingFasts: 'അടുത്ത 14 ദിവസങ്ങളിൽ സുന്നത്ത് നോമ്പുകൾ ഇല്ല.',
  },
  seo: {
    homeTitle: 'ഖുർആൻ ഡെയ്‌ലി — ദിവസേനയുള്ള ഖുർആൻ ഖത്തം, നമസ്കാര സമയം & ദിക്റുകൾ',
    homeDesc:
      'അഞ്ച് നമസ്കാരങ്ങളോട് ചേർന്ന് ഖുർആൻ ഖത്തം പൂർത്തിയാക്കാനും ഓഫ്‌ലൈൻ മുസ്ഹഫ് വായിക്കാനും പ്രഭാത-പ്രദോഷ ദിക്റുകളും നമസ്കാര സമയവും അറിയാനുമുള്ള മലയാളം ആപ്പ്.',
    readTitle: 'ഓഫ്‌ലൈൻ മുസ്ഹഫ് വായിക്കാം — ഖുർആൻ ഡെയ്‌ലി',
    readDesc:
      'ഉസ്മാനി, ഇൻഡോ-പാക് ലിപികളിൽ 604 പേജുള്ള മുസ്ഹഫ് ഓഫ്‌ലൈനായി വായിക്കാം; ഖാരി പാരായണവും ശാന്തമായ പേപ്പർ തീമുകളും.',
    dhikrTitle: 'പ്രഭാത-പ്രദോഷ & നമസ്കാര ശേഷമുള്ള ദിക്റുകൾ — ഖുർആൻ ഡെയ്‌ലി',
    dhikrDesc:
      'പ്രാമാണികമായ പ്രഭാത, പ്രദോഷ, നമസ്കാര ശേഷമുള്ള ദിക്റുകളും ഖത്തം ദുആയും അറബി, മലയാളം അർത്ഥം, ഓഡിയോ സഹിതം.',
    planTitle: 'ഖുർആൻ ഖത്തം പ്ലാനർ (30 ദിവസം & ഇഷ്ടാനുസരണം) — ഖുർആൻ ഡെയ്‌ലി',
    planDesc:
      '15, 30, 60 ദിവസങ്ങളിലോ ഇഷ്ടമുള്ള വേഗതയിലോ അഞ്ച് നമസ്കാരങ്ങളോട് ചേർന്ന് ഖുർആൻ ഖത്തം പ്ലാൻ ചെയ്യുക.',
    prayerTitle: 'നമസ്കാര സമയം, ഹിജ്റ കലണ്ടർ & സുന്നത്ത് നോമ്പുകൾ — ഖുർആൻ ഡെയ്‌ലി',
    prayerDesc:
      'കൃത്യമായ പ്രാദേശിക നമസ്കാര സമയം (ഫജ്ർ, ളുഹ്ർ, അസ്ർ, മഗ്‌രിബ്, ഇശാ), ഹിജ്റ തീയതി, തിങ്കൾ-വ്യാഴം & അയ്യാമുൽ ബീള് സുന്നത്ത് നോമ്പ് ഓർമ്മപ്പെടുത്തലുകൾ.',
  },
}
