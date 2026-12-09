package com.thauba.daily.data

import java.time.DayOfWeek
import java.time.LocalDate
import java.time.chrono.HijrahDate
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoField

data class HijriInfo(
    val day: Int,
    val month: Int,
    val year: Int,
    val monthName: String,
    val formatted: String,
)

data class FastingReminder(
    val id: String,
    val timing: String,
    val title: String,
    val subtitle: String,
    val hadithNote: String,
    val hijriLabel: String,
)

data class UpcomingFastDay(
    val dateLabel: String,
    val hijriLabel: String,
    val titles: List<String>,
    val isToday: Boolean,
    val isTomorrow: Boolean,
)

object SunnahFastingEngine {
    private val monthNames = listOf(
        "", "Muḥarram", "Ṣafar", "Rabīʿ al-Awwal", "Rabīʿ ath-Thānī",
        "Jumādā al-Ūlā", "Jumādā al-Ākhirah", "Rajab", "Shaʿbān",
        "Ramaḍān", "Shawwāl", "Dhul-Qaʿdah", "Dhul-Ḥijjah"
    )

    fun hijriParts(date: LocalDate): HijriInfo {
        val h = HijrahDate.from(date)
        val d = h.get(ChronoField.DAY_OF_MONTH)
        val m = h.get(ChronoField.MONTH_OF_YEAR)
        val y = h.get(ChronoField.YEAR)
        val mName = monthNames.getOrElse(m) { "Month $m" }
        return HijriInfo(d, m, y, mName, "$d $mName $y AH")
    }

    private fun isProhibited(h: HijriInfo): Boolean {
        if (h.month == 10 && h.day == 1) return true
        if (h.month == 12 && h.day in 10..13) return true
        return false
    }

    fun evaluateDate(date: LocalDate): List<Triple<String, String, String>> {
        val h = hijriParts(date)
        if (h.month == 9 || isProhibited(h)) return emptyList()

        val list = mutableListOf<Triple<String, String, String>>()
        if (h.month == 12 && h.day == 9) {
            list += Triple("arafah", "Day of ʿArafah (9 Dhul-Ḥijjah)", "Sahih Muslim 1162")
        }
        if (h.month == 1 && h.day == 10) {
            list += Triple("ashura", "Day of ʿĀshūrāʾ (10 Muḥarram)", "Sahih Muslim 1162")
        } else if (h.month == 1 && h.day == 9) {
            list += Triple("tasua", "Tāsūʿāʾ (9 Muḥarram)", "Sahih Muslim 1134")
        }
        if (h.month == 12 && h.day in 1..8) {
            list += Triple("dhul-hijjah", "Blessed Days of Dhul-Ḥijjah (Day ${h.day})", "Sahih al-Bukhari 969")
        }
        if (h.day in 13..15) {
            list += Triple("ayyam-al-bid", "Ayyām al-Bīḍ (${h.day} ${h.monthName})", "Tirmidhi 761 · Sahih al-Bukhari 1979")
        }
        if (date.dayOfWeek == DayOfWeek.MONDAY) {
            list += Triple("monday", "Monday Sunnah Fast", "Tirmidhi 747")
        } else if (date.dayOfWeek == DayOfWeek.THURSDAY) {
            list += Triple("thursday", "Thursday Sunnah Fast", "Tirmidhi 747")
        }
        return list
    }

    fun reminders(today: LocalDate, tomorrowFajr: String?): List<FastingReminder> {
        val out = mutableListOf<FastingReminder>()
        val tomorrow = today.plusDays(1)
        val th = hijriParts(tomorrow)
        evaluateDate(tomorrow).firstOrNull()?.let { (id, title, note) ->
            val suhoor = tomorrowFajr?.let { "Prepare tonight; Suhoor ends at Fajr ($it)." }
                ?: "Prepare your intention tonight for Suhoor."
            out += FastingReminder("tomorrow-$id", "Prepare Tonight", "Tomorrow: $title", suhoor, note, th.formatted)
        }
        val todayH = hijriParts(today)
        evaluateDate(today).firstOrNull()?.let { (id, title, note) ->
            out += FastingReminder("today-$id", "Fast Today", "Today: $title", "Sunnah fasting day today.", note, todayH.formatted)
        }
        return out
    }

    fun upcoming(today: LocalDate, days: Int = 14): List<UpcomingFastDay> {
        val fmt = DateTimeFormatter.ofPattern("EEE, MMM d")
        val list = mutableListOf<UpcomingFastDay>()
        for (offset in 0..days) {
            val d = today.plusDays(offset.toLong())
            val matches = evaluateDate(d)
            if (matches.isEmpty()) continue
            val h = hijriParts(d)
            list += UpcomingFastDay(
                dateLabel = d.format(fmt),
                hijriLabel = "${h.day} ${h.monthName}",
                titles = matches.map { it.second },
                isToday = offset == 0,
                isTomorrow = offset == 1,
            )
        }
        return list
    }
}
