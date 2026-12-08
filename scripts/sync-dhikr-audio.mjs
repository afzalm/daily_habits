#!/usr/bin/env node
/**
 * Sync & self-host Adhkar voice files into public/audio/dhikr/:
 * 1. Real human Hisn al-Muslim MP3s (Sheikh Hamad Al-Durailem via rn0x/Adhkar-json)
 * 2. Real human Quranic Qari MP3s (Al-Husary via EveryAyah, concatenated cleanly for multi-ayah passages)
 * 3. Google Cloud Text-to-Speech Chirp 3 HD (ar-XA-Chirp3-HD-Charon) fallback for any remaining
 *    items when GOOGLE_CLOUD_TTS_API_KEY (or GOOGLE_API_KEY) is provided.
 *
 * Outputs public/audio/dhikr/manifest.json so the PWA serves 100% self-hosted offline audio.
 */
import { mkdir, writeFile, access } from 'node:fs/promises'
import { join } from 'node:path'

const OUT_DIR = join(process.cwd(), 'public', 'audio', 'dhikr')
const HISN_BASE = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/main/audio'
const EVERYAYAH_BASE = 'https://everyayah.com/data/Husary_128kbps'

/** Map dhikr ID -> Hisn al-Muslim human MP3 filename */
const HISN_MAP = {
  'morning-hayyu-qayyum': '88.mp3',
  'morning-kursi': '75.mp3',
  'morning-3-quls': '76.mp3',
  'morning-asbahna': '77.mp3',
  'morning-sayyid-istighfar': '79.mp3',
  'morning-ushhiduka': '80.mp3',
  'morning-afini': '82.mp3',
  'morning-hasbiyallah': '83.mp3',
  'morning-afwa-afiyah': '84.mp3',
  'morning-bismillah-protection': '86.mp3',
  'morning-radiytu': '87.mp3',
  'morning-ilman-nafia': '95.mp3',
  'morning-subhanallah-adada': '94.mp3',
  'morning-salawat': '98.mp3',
  'morning-tahlil-100': '92.mp3',
  'morning-subhanallah': '91.mp3',
  'morning-istighfar-100': '96.mp3',
  'evening-kursi': '75.mp3',
  'evening-kalimat': '97.mp3',
  'evening-bismillah': '86.mp3',
  'evening-muawwidhat': '76.mp3',
  'evening-salawat': '98.mp3',
  'salah-istighfar': '66.mp3',
  'salah-salam': '66.mp3',
  'salah-subhanallah': '69.mp3',
  'salah-alhamdulillah': '69.mp3',
  'salah-allahu-akbar': '69.mp3',
  'salah-completion': '92.mp3',
  'salah-kursi': '71.mp3',
  'sleep-kursi': '75.mp3',
  'sleep-3-quls': '76.mp3',
  'sleep-fear-protection': '113.mp3',
}

/** Map Quranic dhikr ID -> array of [surah, ayah] for real Qari audio */
const QURAN_MAP = {
  'morning-surah-rum': [
    [30, 17],
    [30, 18],
    [30, 19],
  ],
  'morning-hashr-last-3': [
    [59, 22],
    [59, 23],
    [59, 24],
  ],
  'sleep-amanar-rasul': [
    [2, 285],
    [2, 286],
  ],
  'habit-quran': [[17, 82]],
  'salah-ikhlas': [
    [112, 1],
    [112, 2],
    [112, 3],
    [112, 4],
  ],
  'salah-falaq': [
    [113, 1],
    [113, 2],
    [113, 3],
    [113, 4],
    [113, 5],
  ],
  'salah-nas': [
    [114, 1],
    [114, 2],
    [114, 3],
    [114, 4],
    [114, 5],
    [114, 6],
  ],
}

/** Items without a Hisn al-Muslim/Quran MP3 -> synthesized with Google Cloud Chirp 3 HD when API key is set */
const CHIRP3HD_FALLBACKS = {
  'morning-opening-nimah':
    'اَللّٰهُمَّ إِنِّي أَصْبَحْتُ مِنْكَ فِي نِعْمَةٍ وَعَافِيَةٍ وَسِتْرٍ، فَأَتِمَّ عَلَيَّ نِعْمَتَكَ وَعَافِيَتَكَ وَسِتْرَكَ فِي الدُّنْيَا وَالْآخِرَةِ',
  'evening-amsayna':
    'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
  'habit-bismillah': 'بِسْمِ اللَّهِ',
  'habit-barakah': 'اللَّهُمَّ بَارِكْ',
  'habit-salam': 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
  'khatam-dua':
    'اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً، اللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نَسِيتُ وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ وَارْزُقْنِي تِلَاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ وَاجْعَلْهُ لِي حُجَّةً يَا رَبَّ الْعَالَمِينَ',
}

async function fileExists(p) {
  try {
    await access(p)
    return true
  } catch {
    return false
  }
}

async function downloadBuffer(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return Buffer.from(await res.arrayBuffer())
}

async function synthesizeChirp3Hd(text, apiKey) {
  const res = await fetch(
    `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: { text },
        voice: {
          languageCode: 'ar-XA',
          name: 'ar-XA-Chirp3-HD-Charon',
        },
        audioConfig: {
          audioEncoding: 'MP3',
          speakingRate: 0.92,
        },
      }),
    }
  )
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Chirp 3 HD TTS failed (${res.status}): ${body.slice(0, 200)}`)
  }
  const data = await res.json()
  return Buffer.from(data.audioContent, 'base64')
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  const manifest = {}

  // 1. Download unique Hisn al-Muslim MP3s once and share across duplicate IDs
  const uniqueHisnFiles = Array.from(new Set(Object.values(HISN_MAP)))
  console.log(`Downloading ${uniqueHisnFiles.length} real human Hisn al-Muslim MP3s...`)
  for (const filename of uniqueHisnFiles) {
    const localName = `hisn-${filename}`
    const localPath = join(OUT_DIR, localName)
    if (!(await fileExists(localPath))) {
      const buf = await downloadBuffer(`${HISN_BASE}/${filename}`)
      await writeFile(localPath, buf)
    }
  }
  for (const [id, filename] of Object.entries(HISN_MAP)) {
    manifest[id] = {
      src: `/audio/dhikr/hisn-${filename}`,
      source: 'human-hisn',
      label: 'Sheikh Hamad Al-Durailem',
    }
  }

  // 2. Download real human Qari MP3s for Quranic Adhkar
  console.log(`Downloading ${Object.keys(QURAN_MAP).length} real human Qari Quranic Adhkar...`)
  for (const [id, ayahs] of Object.entries(QURAN_MAP)) {
    const localName = `qari-${id}.mp3`
    const localPath = join(OUT_DIR, localName)
    if (!(await fileExists(localPath))) {
      const buffers = []
      for (const [s, a] of ayahs) {
        const sPad = String(s).padStart(3, '0')
        const aPad = String(a).padStart(3, '0')
        buffers.push(await downloadBuffer(`${EVERYAYAH_BASE}/${sPad}${aPad}.mp3`))
      }
      await writeFile(localPath, Buffer.concat(buffers))
    }
    manifest[id] = {
      src: `/audio/dhikr/${localName}`,
      source: 'human-qari',
      label: 'Mahmoud Khalil Al-Husary',
    }
  }

  // 3. Optional Chirp 3 HD fallback for items without a human recording
  const apiKey = process.env.GOOGLE_CLOUD_TTS_API_KEY || process.env.GOOGLE_API_KEY || ''
  let chirpGenerated = 0
  const missingChirp = []

  for (const [id, arabicText] of Object.entries(CHIRP3HD_FALLBACKS)) {
    const localName = `chirp-${id}.mp3`
    const localPath = join(OUT_DIR, localName)
    if (await fileExists(localPath)) {
      manifest[id] = {
        src: `/audio/dhikr/${localName}`,
        source: 'chirp3hd',
        label: 'Chirp 3 HD (Arabic)',
      }
      continue
    }
    if (apiKey) {
      try {
        const buf = await synthesizeChirp3Hd(arabicText, apiKey)
        await writeFile(localPath, buf)
        manifest[id] = {
          src: `/audio/dhikr/${localName}`,
          source: 'chirp3hd',
          label: 'Chirp 3 HD (Arabic)',
        }
        chirpGenerated++
      } catch (err) {
        console.warn(`Chirp 3 HD skipped for ${id}:`, err.message)
        missingChirp.push(id)
      }
    } else {
      missingChirp.push(id)
    }
  }

  await writeFile(join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2))
  console.log(
    `Done! Self-hosted ${Object.keys(manifest).length} Adhkar voice files in public/audio/dhikr/ (Chirp 3 HD newly generated: ${chirpGenerated}).`
  )
  if (missingChirp.length) {
    console.log(
      `Remaining ${missingChirp.length} clips ready for Chirp 3 HD synthesis (${missingChirp.join(', ')}). Run with GOOGLE_CLOUD_TTS_API_KEY=<key> bun run sync:dhikr-audio to generate and host them.`
    )
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
