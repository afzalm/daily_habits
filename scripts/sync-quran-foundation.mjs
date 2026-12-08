#!/usr/bin/env node
/**
 * Sync core Quran Foundation API v4 content into static JSON under public/data/quran/:
 * - chapters.json (114 surahs)
 * - juzs.json (30 juz boundaries)
 * - pages-index.json (604 Madani pages)
 * - juz-1.json .. juz-30.json (6,236 verses with Uthmani, IndoPak, and word-by-word
 *   [textUthmani, textIndopak, translation, transliteration] tuples)
 *
 * Runtime reading, script switching, and word-by-word meanings require ZERO API calls.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const API_BASE = 'https://api.quran.com/api/v4'
const OUT_DIR = join(process.cwd(), 'public', 'data', 'quran')

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`)
  }
  return res.json()
}

async function fetchAllJuzVerses(juzNumber) {
  const verses = []
  let page = 1
  while (true) {
    const url =
      `${API_BASE}/verses/by_juz/${juzNumber}` +
      `?words=true` +
      `&word_fields=text_uthmani,text_indopak` +
      `&fields=text_uthmani,text_indopak,page_number,juz_number,hizb_number,rub_el_hizb_number` +
      `&per_page=50&page=${page}`
    const data = await fetchJson(url)
    for (const v of data.verses || []) {
      const [sStr, aStr] = String(v.verse_key).split(':')
      const words = (v.words || [])
        .filter((w) => w.char_type_name === 'word')
        .map((w) => [
          w.text_uthmani || w.text || '',
          w.text_indopak || w.text_uthmani || w.text || '',
          w.translation?.text || '',
          w.transliteration?.text || '',
        ])

      verses.push({
        id: v.id,
        k: v.verse_key,
        s: Number(sStr),
        a: Number(aStr),
        p: v.page_number,
        j: v.juz_number,
        h: v.hizb_number,
        r: v.rub_el_hizb_number,
        t: v.text_uthmani || words.map((w) => w[0]).join(' '),
        ti: v.text_indopak || words.map((w) => w[1]).join(' '),
        w: words,
      })
    }
    const nextPage = data.pagination?.next_page
    if (!nextPage) break
    page = nextPage
  }
  return verses
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  console.log('Syncing chapters from Quran Foundation API v4...')
  const chaptersRes = await fetchJson(`${API_BASE}/chapters?language=en`)
  const chapters = (chaptersRes.chapters || []).map((c) => ({
    id: c.id,
    nameSimple: c.name_simple,
    nameArabic: c.name_arabic,
    translatedName: c.translated_name?.name || '',
    versesCount: c.verses_count,
    revelationPlace: c.revelation_place,
    bismillahPre: Boolean(c.bismillah_pre),
    pages: c.pages || [1, 1],
  }))
  await writeFile(join(OUT_DIR, 'chapters.json'), JSON.stringify(chapters))

  console.log('Syncing 30 Juz boundaries...')
  const juzsRes = await fetchJson(`${API_BASE}/juzs`)
  const seenJuz = new Set()
  const juzs = []
  for (const j of juzsRes.juzs || []) {
    if (seenJuz.has(j.juz_number)) continue
    seenJuz.add(j.juz_number)
    juzs.push({
      juzNumber: j.juz_number,
      verseMapping: j.verse_mapping,
      firstVerseId: j.first_verse_id,
      lastVerseId: j.last_verse_id,
      versesCount: j.verses_count,
    })
  }
  juzs.sort((a, b) => a.juzNumber - b.juzNumber)
  await writeFile(join(OUT_DIR, 'juzs.json'), JSON.stringify(juzs))

  const pagesMap = new Map()
  let totalVerses = 0
  let totalWords = 0

  // Sync in small concurrent batches of 3 juzs so it completes swiftly without hammering the API
  const allJuzNums = Array.from({ length: 30 }, (_, i) => i + 1)
  const juzResults = new Map()

  for (let i = 0; i < allJuzNums.length; i += 3) {
    const batch = allJuzNums.slice(i, i + 3)
    const fetched = await Promise.all(batch.map(async (juz) => [juz, await fetchAllJuzVerses(juz)]))
    for (const [juz, verses] of fetched) {
      juzResults.set(juz, verses)
      await writeFile(join(OUT_DIR, `juz-${juz}.json`), JSON.stringify(verses))
      totalVerses += verses.length
      for (const v of verses) totalWords += v.w.length
    }
    process.stdout.write(`\rSynced ${Math.min(i + 3, 30)}/30 Juzs (${totalVerses} verses, ${totalWords} words)`)
  }
  process.stdout.write('\n')

  for (let juz = 1; juz <= 30; juz++) {
    for (const v of juzResults.get(juz) || []) {
      const existing = pagesMap.get(v.p)
      if (!existing) {
        pagesMap.set(v.p, {
          p: v.p,
          j: v.j,
          h: v.h,
          s: v.s,
          a: v.a,
          eS: v.s,
          eA: v.a,
          c: 1,
        })
      } else {
        existing.eS = v.s
        existing.eA = v.a
        existing.c += 1
      }
    }
  }

  const pagesIndex = Array.from(pagesMap.values()).sort((a, b) => a.p - b.p)
  await writeFile(join(OUT_DIR, 'pages-index.json'), JSON.stringify(pagesIndex))

  console.log(
    `Done! Saved ${chapters.length} chapters, ${juzs.length} juzs, ${pagesIndex.length} pages, ${totalVerses} verses, and ${totalWords} words to public/data/quran/`
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
