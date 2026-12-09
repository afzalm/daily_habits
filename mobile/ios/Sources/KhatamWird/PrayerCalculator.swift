import Foundation

/// Pure Swift offline astronomical prayer times & Qibla bearing calculator (zero network calls).
public enum PrayerCalculator {
    private static let rad = Double.pi / 180.0
    private static let deg = 180.0 / Double.pi
    private static let kaabaLat = 21.4225
    private static let kaabaLon = 39.8262

    public static func qiblaBearing(latitude: Double, longitude: Double) -> Double {
        let phi1 = latitude * rad
        let phi2 = kaabaLat * rad
        let dLambda = (kaabaLon - longitude) * rad
        let y = sin(dLambda)
        let x = cos(phi1) * tan(phi2) - sin(phi1) * cos(dLambda)
        let bearing = atan2(y, x) * deg
        return (bearing + 360.0).truncatingRemainder(dividingBy: 360.0)
    }

    public static func calculateTimes(
        for date: Date,
        settings: PrayerSettings,
        timeZone: TimeZone = .current
    ) -> [PrayerKey: Date] {
        let cal = Calendar(identifier: .gregorian)
        let comps = cal.dateComponents(in: timeZone, from: date)
        let year = comps.year ?? 2026
        let month = comps.month ?? 1
        let day = comps.day ?? 1

        let jd = julianDay(year: year, month: month, day: day) - settings.longitude / (15.0 * 24.0)
        let (decl, eqt) = sunPosition(jd: jd)

        let tzHours = Double(timeZone.secondsFromGMT(for: date)) / 3600.0
        let noonHours = 12.0 + tzHours - (settings.longitude / 15.0) - (eqt / 60.0)

        let angles = settings.method.angles
        let fajrDelta = hourAngle(lat: settings.latitude, decl: decl, angle: -angles.fajr)
        let sunriseDelta = hourAngle(lat: settings.latitude, decl: decl, angle: -0.833)
        let maghribDelta = sunriseDelta
        let asrFactor = settings.hanafiAsr ? 2.0 : 1.0
        let asrAngle = atan(1.0 / (asrFactor + tan(abs(settings.latitude - decl) * rad))) * deg
        let asrDelta = hourAngle(lat: settings.latitude, decl: decl, angle: asrAngle)

        let fajrH = noonHours - fajrDelta
        let dhuhrH = noonHours + (1.0 / 60.0)
        let asrH = noonHours + asrDelta
        let maghribH = noonHours + maghribDelta
        let ishaH: Double
        if let mins = angles.ishaMinutesAfterMaghrib {
            ishaH = maghribH + (mins / 60.0)
        } else {
            ishaH = noonHours + hourAngle(lat: settings.latitude, decl: decl, angle: -angles.isha)
        }

        let startOfDay = cal.startOfDay(for: date)
        return [
            .fajr: startOfDay.addingTimeInterval(fajrH * 3600),
            .dhuhr: startOfDay.addingTimeInterval(dhuhrH * 3600),
            .asr: startOfDay.addingTimeInterval(asrH * 3600),
            .maghrib: startOfDay.addingTimeInterval(maghribH * 3600),
            .isha: startOfDay.addingTimeInterval(ishaH * 3600),
        ]
    }

    private static func julianDay(year: Int, month: Int, day: Int) -> Double {
        var y = Double(year)
        var m = Double(month)
        if m <= 2 {
            y -= 1
            m += 12
        }
        let a = floor(y / 100.0)
        let b = 2.0 - a + floor(a / 4.0)
        return floor(365.25 * (y + 4716.0)) + floor(30.6001 * (m + 1.0)) + Double(day) + b - 1524.5
    }

    private static func sunPosition(jd: Double) -> (declinationDeg: Double, equationOfTimeMin: Double) {
        let d = jd - 2451545.0
        let g = (357.529 + 0.98560028 * d).truncatingRemainder(dividingBy: 360.0)
        let q = (280.459 + 0.98564736 * d).truncatingRemainder(dividingBy: 360.0)
        let l = (q + 1.915 * sin(g * rad) + 0.020 * sin(2.0 * g * rad)).truncatingRemainder(dividingBy: 360.0)
        let e = 23.439 - 0.00000036 * d
        let ra = atan2(cos(e * rad) * sin(l * rad), cos(l * rad)) * deg / 15.0
        let decl = asin(sin(e * rad) * sin(l * rad)) * deg
        var eqT = (q / 15.0) - ra
        if eqT > 12 { eqT -= 24 }
        if eqT < -12 { eqT += 24 }
        return (decl, eqT * 60.0)
    }

    private static func hourAngle(lat: Double, decl: Double, angle: Double) -> Double {
        let num = sin(angle * rad) - sin(lat * rad) * sin(decl * rad)
        let den = cos(lat * rad) * cos(decl * rad)
        let ratio = max(-1.0, min(1.0, num / den))
        return acos(ratio) * deg / 15.0
    }
}
