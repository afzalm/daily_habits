export interface HijriParts {
  day: number
  month: number
  year: number
  monthName: string
  formatted: string
}

export interface FastingReminder {
  id: string
  timing: 'tomorrow' | 'today' | 'season'
  title: string
  subtitle: string
  hadithNote: string
  dateIso: string
  hijriLabel: string
}

const HIJRI_MONTH_NAMES_EN = [
  'Muharram',
  'Safar',
  'Rabiʿ al-Awwal',
  'Rabiʿ al-Thani',
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  'Shaʿban',
  'Ramadan',
  'Shawwal',
  'Dhul-Qaʿdah',
  'Dhul-Hijjah',
] as const

const HIJRI_MONTH_NAMES_ML = [
  'മുഹർറം',
  'സഫർ',
  'റബീഉൽ അവ്വൽ',
  'റബീഉൽ ആഖിർ',
  'ജമാദുൽ അവ്വൽ',
  'ജമാദുൽ ആഖിർ',
  'റജബ്',
  'ശഅ്ബാൻ',
  'റമളാൻ',
  'ശവ്വാൽ',
  'ദുൽഖഅ്ദ',
  'ദുൽഹിജ്ജ',
] as const

const WEEKDAY_SHORT_ML = ['ഞായർ', 'തിങ്കൾ', 'ചൊവ്വ', 'ബുധൻ', 'വ്യാഴം', 'വെള്ളി', 'ശനി'] as const
const GREGORIAN_MONTH_SHORT_ML = [
  'ജനു',
  'ഫെബ്രു',
  'മാർച്ച്',
  'ഏപ്രിൽ',
  'മെയ്',
  'ജൂൺ',
  'ജൂലൈ',
  'ഓഗ',
  'സെപ്റ്റം',
  'ഒക്ടോ',
  'നവം',
  'ഡിസം',
] as const

const HIJRI_LOCALES = [
  'en-u-ca-islamic-umalqura',
  'en-u-ca-islamic-civil',
  'en-u-ca-islamic-tbla',
  'en-u-ca-islamic',
] as const

/**
 * Pure-JS Gregorian → Islamic (tabular/civil) conversion fallback
 * for browsers whose Intl/ICU omits Islamic calendars and silently falls back to Gregorian.
 */
function gregorianToHijriFallback(date: Date): { day: number; month: number; year: number } {
  const gYear = date.getFullYear()
  const gMonth = date.getMonth() + 1
  const gDay = date.getDate()

  // Gregorian date to Julian Day Number
  const a = Math.floor((14 - gMonth) / 12)
  const y = gYear + 4800 - a
  const m = gMonth + 12 * a - 3
  const jd =
    gDay +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045

  // Julian Day Number to Islamic tabular calendar
  let l = jd - 1948440 + 10632
  const n = Math.floor((l - 1) / 10631)
  l = l - 10631 * n + 354
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238)
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29
  const month = Math.floor((24 * l) / 709)
  const day = l - Math.floor((709 * month) / 24)
  const year = 30 * n + j - 30

  return {
    day: Math.min(30, Math.max(1, day)),
    month: Math.min(12, Math.max(1, month)),
    year,
  }
}

export function getHijriParts(date: Date, lang: 'en' | 'ml' = 'en'): HijriParts {
  const monthNames = lang === 'ml' ? HIJRI_MONTH_NAMES_ML : HIJRI_MONTH_NAMES_EN
  const eraSuffix = lang === 'ml' ? 'ഹിജ്റ' : 'AH'
  for (const locale of HIJRI_LOCALES) {
    try {
      const fmt = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
      })
      const resolvedCal = fmt.resolvedOptions().calendar || ''
      if (!resolvedCal.startsWith('islamic')) continue

      const parts = fmt.formatToParts(date)
      const day = Number.parseInt(parts.find((p) => p.type === 'day')?.value || '', 10)
      const month = Number.parseInt(parts.find((p) => p.type === 'month')?.value || '', 10)
      const year = Number.parseInt(parts.find((p) => p.type === 'year')?.value || '', 10)

      // Guard against engines that silently return Gregorian years (e.g. 2026)
      if (
        Number.isFinite(day) &&
        Number.isFinite(month) &&
        Number.isFinite(year) &&
        day >= 1 &&
        day <= 30 &&
        month >= 1 &&
        month <= 12 &&
        year >= 1300 &&
        year < 1700
      ) {
        const monthName = monthNames[month - 1] || monthNames[0]
        return {
          day,
          month,
          year,
          monthName,
          formatted: `${day} ${monthName} ${year} ${eraSuffix}`,
        }
      }
    } catch {
      // Try next Islamic calendar locale
    }
  }

  const fallback = gregorianToHijriFallback(date)
  const monthName = monthNames[fallback.month - 1] || monthNames[0]
  return {
    day: fallback.day,
    month: fallback.month,
    year: fallback.year,
    monthName,
    formatted: `${fallback.day} ${monthName} ${fallback.year} ${eraSuffix}`,
  }
}

export function isProhibitedFastDay(h: HijriParts): boolean {
  // Eid al-Fitr (1 Shawwal)
  if (h.month === 10 && h.day === 1) return true
  // Eid al-Adha (10 Dhul-Hijjah) and Days of Tashriq (11, 12, 13 Dhul-Hijjah)
  if (h.month === 12 && h.day >= 10 && h.day <= 13) return true
  return false
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export interface DayFastMatch {
  id: string
  title: string
  hadithNote: string
  priority: number
}

/**
 * Evaluates whether a given calendar date is an authentic Sunnah / Nafl fasting day.
 * Skips Ramadan (obligatory fast) and the 5 prohibited Eid/Tashriq days.
 */
export function evaluateSunnahFastForDate(date: Date, lang: 'en' | 'ml' = 'en'): DayFastMatch[] {
  const h = getHijriParts(date, lang)
  if (h.month === 9 || isProhibitedFastDay(h)) return []

  const isMl = lang === 'ml'
  const matches: DayFastMatch[] = []
  const weekday = date.getDay() // 0 Sun, 1 Mon, 4 Thu

  // 1. Day of Arafah (9 Dhul-Hijjah)
  if (h.month === 12 && h.day === 9) {
    matches.push({
      id: 'arafah',
      title: isMl ? 'അറഫ നോമ്പ് (ദുൽഹിജ്ജ 9)' : 'Day of ʿArafah (9 Dhul-Ḥijjah)',
      hadithNote: isMl
        ? 'കഴിഞ്ഞ വർഷത്തെയും വരാനിരിക്കുന്ന വർഷത്തെയും പാപങ്ങൾക്ക് പ്രായശ്ചിത്തമാകുന്നു (സ്വഹീഹ് മുസ്‌ലിം 1162).'
        : 'Expiates the sins of the previous year and the coming year (Sahih Muslim 1162).',
      priority: 100,
    })
  }

  // 2. Ashura (10 Muharram) & Tasu'a (9 Muharram)
  if (h.month === 1 && h.day === 10) {
    matches.push({
      id: 'ashura',
      title: isMl ? 'ആശൂറാഅ് നോമ്പ് (മുഹർറം 10)' : 'Day of ʿĀshūrāʾ (10 Muḥarram)',
      hadithNote: isMl
        ? 'കഴിഞ്ഞ വർഷത്തെ പാപങ്ങൾക്ക് പ്രായശ്ചിത്തമാകുന്നു (സ്വഹീഹ് മുസ്‌ലിം 1162).'
        : 'Expiates the sins of the previous year (Sahih Muslim 1162).',
      priority: 95,
    })
  } else if (h.month === 1 && h.day === 9) {
    matches.push({
      id: 'tasua',
      title: isMl ? 'താസൂആഅ് നോമ്പ് (മുഹർറം 9)' : 'Tāsūʿāʾ (9 Muḥarram)',
      hadithNote: isMl
        ? 'ആശൂറാഇനോടൊപ്പം നോൽക്കാൻ പ്രോത്സാഹിപ്പിക്കപ്പെട്ട നോമ്പ് (സ്വഹീഹ് മുസ്‌ലിം 1134).'
        : 'Recommended alongside ʿĀshūrāʾ (Sahih Muslim 1134).',
      priority: 90,
    })
  }

  // 3. First 9 days of Dhul-Hijjah (days 1-8; day 9 handled as Arafah)
  if (h.month === 12 && h.day >= 1 && h.day <= 8) {
    matches.push({
      id: 'dhul-hijjah-9',
      title: isMl
        ? `ദുൽഹിജ്ജയിലെ അനുഗ്രഹീത ദിനങ്ങൾ (ദിവസം ${h.day})`
        : `Blessed Days of Dhul-Ḥijjah (Day ${h.day})`,
      hadithNote: isMl
        ? 'സൽകർമ്മങ്ങൾ ചെയ്യാൻ ഈ പത്ത് ദിവസങ്ങളെക്കാൾ അല്ലാഹുവിന് പ്രിയങ്കരമായ മറ്റു ദിവസങ്ങളില്ല (സ്വഹീഹ് ബുഖാരി 969).'
        : 'No days are more beloved to Allah for righteous deeds than these ten days (Sahih al-Bukhari 969).',
      priority: 85,
    })
  }

  // 4. Ayyam al-Bid (White Days: 13th, 14th, 15th)
  if (h.day >= 13 && h.day <= 15) {
    matches.push({
      id: `ayyam-al-bid-${h.day}`,
      title: isMl ? `അയ്യാമുൽ ബീള് (${h.day} ${h.monthName})` : `Ayyām al-Bīḍ (${h.day} ${h.monthName})`,
      hadithNote: isMl
        ? 'എല്ലാ മാസവും 13, 14, 15 ദിവസങ്ങളിൽ നോമ്പനുഷ്ഠിക്കുന്നത് വർഷം മുഴുവൻ നോമ്പനുഷ്ഠിക്കുന്നതിന് തുല്യമാണ് (തിർമിദി 761 · ബുഖാരി 1979).'
        : 'Fasting the 13th, 14th, and 15th of every lunar month is like fasting the entire year (Tirmidhi 761 · Sahih al-Bukhari 1979).',
      priority: 80,
    })
  }

  // 5. Weekly Sunnah: Monday & Thursday
  if (weekday === 1) {
    matches.push({
      id: 'monday',
      title: isMl ? 'തിങ്കളാഴ്ച സുന്നത്ത് നോമ്പ്' : 'Monday Sunnah Fast',
      hadithNote: isMl
        ? 'തിങ്കളും വ്യാഴവും കർമ്മങ്ങൾ സമർപ്പിക്കപ്പെടുന്നു; നോമ്പുകാരനായിരിക്കാൻ നബി ﷺ ഇഷ്ടപ്പെട്ടിരുന്നു (തിർമിദി 747).'
        : 'Deeds are presented on Monday and Thursday, and the Prophet ﷺ loved to be fasting (Tirmidhi 747).',
      priority: 60,
    })
  } else if (weekday === 4) {
    matches.push({
      id: 'thursday',
      title: isMl ? 'വ്യാഴാഴ്ച സുന്നത്ത് നോമ്പ്' : 'Thursday Sunnah Fast',
      hadithNote: isMl
        ? 'തിങ്കളും വ്യാഴവും കർമ്മങ്ങൾ സമർപ്പിക്കപ്പെടുന്നു; നോമ്പുകാരനായിരിക്കാൻ നബി ﷺ ഇഷ്ടപ്പെട്ടിരുന്നു (തിർമിദി 747).'
        : 'Deeds are presented on Monday and Thursday, and the Prophet ﷺ loved to be fasting (Tirmidhi 747).',
      priority: 60,
    })
  }

  return matches.sort((a, b) => b.priority - a.priority)
}

export function getActionableFastingReminders(
  now: Date,
  tomorrowFajrLabel?: string,
  lang: 'en' | 'ml' = 'en'
): FastingReminder[] {
  const isMl = lang === 'ml'
  const reminders: FastingReminder[] = []

  const tomorrow = new Date(now)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowHijri = getHijriParts(tomorrow, lang)
  const tomorrowFasts = evaluateSunnahFastForDate(tomorrow, lang)

  if (tomorrowFasts.length > 0) {
    const primary = tomorrowFasts[0]!
    const secondary = tomorrowFasts.length > 1 ? ` + ${tomorrowFasts[1]!.title}` : ''
    const suhoorNote = tomorrowFajrLabel
      ? isMl
        ? `ഇന്ന് രാത്രി ഒരുങ്ങുക; അത്താഴം ഫജ്ർ (${tomorrowFajrLabel}) വരെ.`
        : `Prepare tonight; Suhoor ends at Fajr (${tomorrowFajrLabel}).`
      : isMl
        ? 'അത്താഴത്തിനായി ഇന്ന് രാത്രി നിയ്യത്ത് ചെയ്യുക.'
        : 'Prepare your intention tonight for Suhoor.'
    reminders.push({
      id: `tomorrow-${primary.id}`,
      timing: 'tomorrow',
      title: `${isMl ? 'നാളെ' : 'Tomorrow'}: ${primary.title}${secondary}`,
      subtitle: suhoorNote,
      hadithNote: primary.hadithNote,
      dateIso: toIsoDate(tomorrow),
      hijriLabel: tomorrowHijri.formatted,
    })
  }

  const todayHijri = getHijriParts(now, lang)
  const todayFasts = evaluateSunnahFastForDate(now, lang)
  if (todayFasts.length > 0) {
    const primary = todayFasts[0]!
    reminders.push({
      id: `today-${primary.id}`,
      timing: 'today',
      title: `${isMl ? 'ഇന്ന്' : 'Today'}: ${primary.title}`,
      subtitle: isMl ? 'ഇന്ന് സുന്നത്ത് നോമ്പ് ദിവസമാണ്.' : 'Sunnah fasting day today.',
      hadithNote: primary.hadithNote,
      dateIso: toIsoDate(now),
      hijriLabel: todayHijri.formatted,
    })
  }

  // Seasonal reminders (Shawwal 6 days, Sha'ban)
  if (todayHijri.month === 10 && todayHijri.day >= 2) {
    reminders.push({
      id: 'season-shawwal',
      timing: 'season',
      title: isMl ? 'ശവ്വാലിലെ ആറ് നോമ്പുകൾ' : 'Six Days of Shawwāl',
      subtitle: isMl
        ? 'വർഷം മുഴുവൻ നോമ്പനുഷ്ഠിച്ച പ്രതിഫലത്തിനായി ശവ്വാലിൽ ആറ് ദിവസം നോമ്പനുഷ്ഠിക്കുക.'
        : 'Fast any six days during Shawwāl for the reward of fasting the whole year.',
      hadithNote: isMl ? 'സ്വഹീഹ് മുസ്‌ലിം 1164.' : 'Sahih Muslim 1164.',
      dateIso: toIsoDate(now),
      hijriLabel: todayHijri.formatted,
    })
  } else if (todayHijri.month === 8 && reminders.length === 0) {
    reminders.push({
      id: 'season-shaban',
      timing: 'season',
      title: isMl ? 'അനുഗ്രഹീതമായ ശഅ്ബാൻ മാസം' : 'Blessed Month of Shaʿbān',
      subtitle: isMl
        ? 'റമളാനിന് മുന്നോടിയായി നബി ﷺ ശഅ്ബാനിൽ ധാരാളമായി നോമ്പനുഷ്ഠിച്ചിരുന്നു.'
        : 'The Prophet ﷺ fasted abundantly in Shaʿbān in preparation for Ramadan.',
      hadithNote: isMl ? 'സ്വഹീഹ് ബുഖാരി 1969.' : 'Sahih al-Bukhari 1969.',
      dateIso: toIsoDate(now),
      hijriLabel: todayHijri.formatted,
    })
  }

  return reminders
}

export interface UpcomingFastDay {
  dateIso: string
  weekdayShort: string
  gregorianShort: string
  hijriShort: string
  titles: string[]
  isTomorrow: boolean
  isToday: boolean
}

export function getUpcomingSunnahFasts(
  now: Date,
  daysAhead = 14,
  lang: 'en' | 'ml' = 'en'
): UpcomingFastDay[] {
  const isMl = lang === 'ml'
  const list: UpcomingFastDay[] = []
  for (let offset = 0; offset <= daysAhead; offset++) {
    const d = new Date(now)
    d.setDate(d.getDate() + offset)
    const fasts = evaluateSunnahFastForDate(d, lang)
    if (!fasts.length) continue
    const h = getHijriParts(d, lang)
    list.push({
      dateIso: toIsoDate(d),
      weekdayShort: isMl
        ? WEEKDAY_SHORT_ML[d.getDay()] || ''
        : new Intl.DateTimeFormat('en', { weekday: 'short' }).format(d),
      gregorianShort: isMl
        ? `${GREGORIAN_MONTH_SHORT_ML[d.getMonth()] || ''} ${d.getDate()}`
        : new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(d),
      hijriShort: `${h.day} ${h.monthName}`,
      titles: fasts.map((f) => f.title),
      isToday: offset === 0,
      isTomorrow: offset === 1,
    })
  }
  return list
}
