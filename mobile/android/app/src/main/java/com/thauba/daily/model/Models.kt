package com.thauba.daily.model

import kotlinx.serialization.Serializable

@Serializable
data class ChapterMeta(
    val id: Int,
    val nameSimple: String,
    val nameArabic: String,
    val translatedName: String = "",
    val versesCount: Int,
    val revelationPlace: String = "",
    val bismillahPre: Boolean = true,
    val pages: List<Int> = listOf(1, 1),
)

@Serializable
data class PageIndexEntry(
    val p: Int,
    val j: Int,
    val h: Int,
    val s: Int,
    val a: Int,
    val eS: Int,
    val eA: Int,
    val c: Int,
)

@Serializable
data class CompactVerse(
    val id: Int,
    val k: String,
    val s: Int,
    val a: Int,
    val p: Int,
    val j: Int,
    val h: Int,
    val r: Int,
    val t: String,
    val ti: String? = null,
    val w: List<List<String>>? = null,
)

enum class KhatamPacePreset(val label: String, val defaultPages: Int) {
    FIFTEEN("15 Days", 40),
    THIRTY("30 Days", 20),
    SIXTY("60 Days", 10),
    CUSTOM("Custom", 5),
    OPEN("Open Pace", 4),
}

enum class QuranScript { UTHMANI, INDOPAK }

enum class MushafStyle(val label: String) {
    MADANI("Madani Paper"),
    PARCHMENT("Classic Parchment"),
    INDOPAK("IndoPak Framed"),
    NIGHT("Night Sanctuary"),
}

enum class PrayerKey(val label: String) {
    FAJR("Fajr"),
    DHUHR("Dhuhr"),
    ASR("Asr"),
    MAGHRIB("Maghrib"),
    ISHA("Isha"),
}

enum class DhikrCategory(val label: String) {
    MORNING("Morning (Ṣabāḥ)"),
    EVENING("Evening (Masāʾ)"),
    AFTER_PRAYER("After Prayer"),
    BEDTIME("Before Sleep"),
    SUNNAH_HABITS("Sunnah Habits"),
}

data class DhikrItem(
    val id: String,
    val category: DhikrCategory,
    val title: String,
    val bismillah: Boolean = false,
    val arabic: String,
    val transliteration: String,
    val translation: String,
    val reference: String,
    val targetCount: Int,
)

enum class CalculationMethodKind(
    val label: String,
    val fajrAngle: Double,
    val ishaAngle: Double,
    val ishaMinutesAfterMaghrib: Double? = null
) {
    MUSLIM_WORLD_LEAGUE("Muslim World League", 18.0, 17.0),
    UMM_AL_QURA("Umm al-Qura (Makkah)", 18.5, 0.0, 90.0),
    KARACHI("Karachi", 18.0, 18.0),
    EGYPTIAN("Egyptian General Authority", 19.5, 17.5),
    NORTH_AMERICA("ISNA (North America)", 15.0, 15.0),
    DUBAI("Dubai", 18.2, 18.2),
    SINGAPORE("Singapore / MUIS", 20.0, 18.0),
}

data class PrayerSettings(
    val cityName: String = "Makkah",
    val latitude: Double = 21.4225,
    val longitude: Double = 39.8262,
    val method: CalculationMethodKind = CalculationMethodKind.UMM_AL_QURA,
    val hanafiAsr: Boolean = false,
)

data class CityPreset(
    val name: String,
    val latitude: Double,
    val longitude: Double,
    val method: CalculationMethodKind,
) {
    companion object {
        val ALL = listOf(
            CityPreset("Makkah", 21.4225, 39.8262, CalculationMethodKind.UMM_AL_QURA),
            CityPreset("Madinah", 24.4672, 39.6111, CalculationMethodKind.UMM_AL_QURA),
            CityPreset("Kozhikode", 11.2588, 75.7804, CalculationMethodKind.MUSLIM_WORLD_LEAGUE),
            CityPreset("Mumbai", 19.0760, 72.8777, CalculationMethodKind.KARACHI),
            CityPreset("Dubai", 25.2048, 55.2708, CalculationMethodKind.DUBAI),
            CityPreset("London", 51.5072, -0.1276, CalculationMethodKind.MUSLIM_WORLD_LEAGUE),
            CityPreset("New York", 40.7128, -74.0060, CalculationMethodKind.NORTH_AMERICA),
            CityPreset("Kuala Lumpur", 3.1390, 101.6869, CalculationMethodKind.SINGAPORE),
        )
    }
}
