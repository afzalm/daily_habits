package com.thauba.daily.data

import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.thauba.daily.model.*
import kotlinx.serialization.json.Json
import java.time.LocalDate

class KhatamStore(private val context: Context) {
    companion object {
        const val TOTAL_PAGES = 604
        const val totalPages = TOTAL_PAGES
    }

    private val prefs = context.getSharedPreferences("khatam_wird_prefs", Context.MODE_PRIVATE)
    private val json = Json { ignoreUnknownKeys = true }
    private val juzCache = mutableMapOf<Int, List<CompactVerse>>()

    var currentPage by mutableIntStateOf(prefs.getInt("current_page", 1))
    var pagesPerDay by mutableIntStateOf(prefs.getInt("pages_per_day", 20))
    var preset by mutableStateOf(
        runCatching { KhatamPacePreset.valueOf(prefs.getString("preset", "THIRTY")!!) }
            .getOrDefault(KhatamPacePreset.THIRTY)
    )
    var splitAcrossPrayers by mutableStateOf(prefs.getBoolean("split_prayers", true))
    var showFastingReminders by mutableStateOf(prefs.getBoolean("fasting_reminders", true))
    var script by mutableStateOf(
        runCatching { QuranScript.valueOf(prefs.getString("script", "UTHMANI")!!) }
            .getOrDefault(QuranScript.UTHMANI)
    )
    var mushafStyle by mutableStateOf(
        runCatching { MushafStyle.valueOf(prefs.getString("mushaf_style", "MADANI")!!) }
            .getOrDefault(MushafStyle.MADANI)
    )
    var arabicFontSp by mutableFloatStateOf(prefs.getFloat("arabic_font_sp", 26f))
    var darkTheme by mutableStateOf(prefs.getBoolean("dark_theme", false))

    var prayerSettings by mutableStateOf(
        PrayerSettings(
            cityName = prefs.getString("city_name", "Makkah") ?: "Makkah",
            latitude = prefs.getFloat("lat", 21.4225f).toDouble(),
            longitude = prefs.getFloat("lon", 39.8262f).toDouble(),
            method = runCatching {
                CalculationMethodKind.valueOf(prefs.getString("calc_method", "UMM_AL_QURA")!!)
            }.getOrDefault(CalculationMethodKind.UMM_AL_QURA),
            hanafiAsr = prefs.getBoolean("hanafi_asr", false),
        )
    )

    val dhikrCounts = mutableStateMapOf<String, Int>()
    val chapters: List<ChapterMeta> by lazy { loadAssetJson("quran/chapters.json") }
    val pagesIndex: List<PageIndexEntry> by lazy { loadAssetJson("quran/pages-index.json") }

    init {
        val today = LocalDate.now().toString()
        if (prefs.getString("dhikr_date", "") == today) {
            for (item in AdhkarCatalog.items) {
                val c = prefs.getInt("dhikr_${item.id}", 0)
                if (c > 0) dhikrCounts[item.id] = c
            }
        } else {
            prefs.edit().putString("dhikr_date", today).apply()
        }
    }

    val pagesCompleted: Int get() = (currentPage - 1).coerceIn(0, TOTAL_PAGES)
    val progressFraction: Float get() = pagesCompleted.toFloat() / TOTAL_PAGES.toFloat()
    val pagesPerPrayer: Int get() = kotlin.math.ceil(pagesPerDay / 5.0).toInt().coerceAtLeast(1)

    fun setPace(next: KhatamPacePreset, custom: Int? = null) {
        preset = next
        pagesPerDay = if (next == KhatamPacePreset.CUSTOM) (custom ?: pagesPerDay).coerceIn(1, 120) else next.defaultPages
        prefs.edit().putString("preset", next.name).putInt("pages_per_day", pagesPerDay).apply()
    }

    fun setBookmark(page: Int) {
        currentPage = page.coerceIn(1, TOTAL_PAGES)
        prefs.edit().putInt("current_page", currentPage).apply()
    }

    fun markPagesComplete(count: Int) {
        currentPage = (currentPage + count.coerceAtLeast(1)).coerceAtMost(TOTAL_PAGES + 1)
        prefs.edit().putInt("current_page", currentPage).apply()
    }

    fun incrementDhikr(id: String, target: Int) {
        val cur = dhikrCounts[id] ?: 0
        if (cur >= target) return
        val next = cur + 1
        dhikrCounts[id] = next
        prefs.edit().putString("dhikr_date", LocalDate.now().toString()).putInt("dhikr_$id", next).apply()
    }

    fun resetDhikrCategory(category: DhikrCategory) {
        val editor = prefs.edit()
        AdhkarCatalog.items.filter { it.category == category }.forEach {
            dhikrCounts.remove(it.id)
            editor.remove("dhikr_${it.id}")
        }
        editor.apply()
    }

    fun updatePrayerSettings(next: PrayerSettings) {
        prayerSettings = next
        prefs.edit()
            .putString("city_name", next.cityName)
            .putFloat("lat", next.latitude.toFloat())
            .putFloat("lon", next.longitude.toFloat())
            .putString("calc_method", next.method.name)
            .putBoolean("hanafi_asr", next.hanafiAsr)
            .apply()
    }

    fun toggleTheme() {
        darkTheme = !darkTheme
        prefs.edit().putBoolean("dark_theme", darkTheme).apply()
    }

    fun versesForPage(page: Int): List<CompactVerse> {
        val safePage = page.coerceIn(1, TOTAL_PAGES)
        val juz = pagesIndex.firstOrNull { it.p == safePage }?.j ?: 1
        val list = juzCache.getOrPut(juz) { loadAssetJson("quran/juz-$juz.json") }
        return list.filter { it.p == safePage }
    }

    private inline fun <reified T> loadAssetJson(path: String): List<T> {
        return runCatching {
            val text = context.assets.open(path).bufferedReader().use { it.readText() }
            json.decodeFromString<List<T>>(text)
        }.getOrDefault(emptyList())
    }
}
