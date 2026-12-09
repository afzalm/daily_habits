package com.thauba.daily.data

import com.thauba.daily.model.PrayerKey
import com.thauba.daily.model.PrayerSettings
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.util.TimeZone
import kotlin.math.*

/** Pure Kotlin offline astronomical prayer times & Qibla bearing calculator. */
object PrayerCalculator {
    private const val RAD = Math.PI / 180.0
    private const val DEG = 180.0 / Math.PI
    private const val KAABA_LAT = 21.4225
    private const val KAABA_LON = 39.8262

    fun qiblaBearing(latitude: Double, longitude: Double): Double {
        val phi1 = latitude * RAD
        val phi2 = KAABA_LAT * RAD
        val dLambda = (KAABA_LON - longitude) * RAD
        val y = sin(dLambda)
        val x = cos(phi1) * tan(phi2) - sin(phi1) * cos(dLambda)
        return ((atan2(y, x) * DEG) + 360.0) % 360.0
    }

    fun calculateTimes(
        date: LocalDate,
        settings: PrayerSettings,
        zoneId: ZoneId = ZoneId.systemDefault()
    ): Map<PrayerKey, LocalTime> {
        val jd = julianDay(date.year, date.monthValue, date.dayOfMonth) - settings.longitude / (15.0 * 24.0)
        val (decl, eqt) = sunPosition(jd)

        val tzHours = zoneId.rules.getOffset(date.atStartOfDay(zoneId).toInstant()).totalSeconds / 3600.0
        val noonHours = 12.0 + tzHours - (settings.longitude / 15.0) - (eqt / 60.0)

        val fajrDelta = hourAngle(settings.latitude, decl, -settings.method.fajrAngle)
        val sunriseDelta = hourAngle(settings.latitude, decl, -0.833)
        val asrFactor = if (settings.hanafiAsr) 2.0 else 1.0
        val asrAngle = atan(1.0 / (asrFactor + tan(abs(settings.latitude - decl) * RAD))) * DEG
        val asrDelta = hourAngle(settings.latitude, decl, asrAngle)

        val fajrH = noonHours - fajrDelta
        val dhuhrH = noonHours + (1.0 / 60.0)
        val asrH = noonHours + asrDelta
        val maghribH = noonHours + sunriseDelta
        val ishaH = settings.method.ishaMinutesAfterMaghrib?.let { maghribH + it / 60.0 }
            ?: (noonHours + hourAngle(settings.latitude, decl, -settings.method.ishaAngle))

        return mapOf(
            PrayerKey.FAJR to hoursToLocalTime(fajrH),
            PrayerKey.DHUHR to hoursToLocalTime(dhuhrH),
            PrayerKey.ASR to hoursToLocalTime(asrH),
            PrayerKey.MAGHRIB to hoursToLocalTime(maghribH),
            PrayerKey.ISHA to hoursToLocalTime(ishaH),
        )
    }

    private fun hoursToLocalTime(hours: Double): LocalTime {
        val clamped = ((hours % 24.0) + 24.0) % 24.0
        val totalMinutes = (clamped * 60.0).roundToInt() % (24 * 60)
        return LocalTime.of(totalMinutes / 60, totalMinutes % 60)
    }

    private fun julianDay(year: Int, month: Int, day: Int): Double {
        var y = year.toDouble()
        var m = month.toDouble()
        if (m <= 2) {
            y -= 1
            m += 12
        }
        val a = floor(y / 100.0)
        val b = 2.0 - a + floor(a / 4.0)
        return floor(365.25 * (y + 4716.0)) + floor(30.6001 * (m + 1.0)) + day + b - 1524.5
    }

    private fun sunPosition(jd: Double): Pair<Double, Double> {
        val d = jd - 2451545.0
        val g = (357.529 + 0.98560028 * d) % 360.0
        val q = (280.459 + 0.98564736 * d) % 360.0
        val l = (q + 1.915 * sin(g * RAD) + 0.020 * sin(2.0 * g * RAD)) % 360.0
        val e = 23.439 - 0.00000036 * d
        val ra = atan2(cos(e * RAD) * sin(l * RAD), cos(l * RAD)) * DEG / 15.0
        val decl = asin(sin(e * RAD) * sin(l * RAD)) * DEG
        var eqT = (q / 15.0) - ra
        if (eqT > 12) eqT -= 24
        if (eqT < -12) eqT += 24
        return decl to (eqT * 60.0)
    }

    private fun hourAngle(lat: Double, decl: Double, angle: Double): Double {
        val num = sin(angle * RAD) - sin(lat * RAD) * sin(decl * RAD)
        val den = cos(lat * RAD) * cos(decl * RAD)
        val ratio = (num / den).coerceIn(-1.0, 1.0)
        return acos(ratio) * DEG / 15.0
    }
}
