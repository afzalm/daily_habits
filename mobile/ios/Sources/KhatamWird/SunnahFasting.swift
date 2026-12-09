import Foundation

public struct HijriDateInfo {
    public let day: Int
    public let month: Int
    public let year: Int
    public let monthName: String
    public let formatted: String
}

public struct FastingReminderItem: Identifiable {
    public let id: String
    public let timing: String
    public let title: String
    public let subtitle: String
    public let hadithNote: String
    public let hijriLabel: String
}

public struct UpcomingFastDay: Identifiable {
    public let id = UUID()
    public let dateLabel: String
    public let hijriLabel: String
    public let titles: [String]
    public let isToday: Bool
    public let isTomorrow: Bool
}

public enum SunnahFastingEngine {
    private static let hijriCal = Calendar(identifier: .islamicUmmAlQura)
    private static let monthNames = [
        "", "Muḥarram", "Ṣafar", "Rabīʿ al-Awwal", "Rabīʿ ath-Thānī",
        "Jumādā al-Ūlā", "Jumādā al-Ākhirah", "Rajab", "Shaʿbān",
        "Ramaḍān", "Shawwāl", "Dhul-Qaʿdah", "Dhul-Ḥijjah"
    ]

    public static func hijriParts(for date: Date) -> HijriDateInfo {
        let comps = hijriCal.dateComponents([.day, .month, .year], from: date)
        let d = comps.day ?? 1
        let m = comps.month ?? 1
        let y = comps.year ?? 1447
        let mName = (m >= 1 && m < monthNames.count) ? monthNames[m] : "Month \(m)"
        return HijriDateInfo(day: d, month: m, year: y, monthName: mName, formatted: "\(d) \(mName) \(y) AH")
    }

    public static func isProhibitedFast(_ h: HijriDateInfo) -> Bool {
        if h.month == 10 && h.day == 1 { return true }
        if h.month == 12 && h.day >= 10 && h.day <= 13 { return true }
        return false
    }

    public static func evaluateDate(_ date: Date) -> [(id: String, title: String, note: String)] {
        let h = hijriParts(for: date)
        if h.month == 9 || isProhibitedFast(h) { return [] }

        var list: [(String, String, String)] = []
        let weekday = Calendar.current.component(.weekday, from: date) // 1 Sun, 2 Mon, 5 Thu

        if h.month == 12 && h.day == 9 {
            list.append(("arafah", "Day of ʿArafah (9 Dhul-Ḥijjah)", "Sahih Muslim 1162"))
        }
        if h.month == 1 && h.day == 10 {
            list.append(("ashura", "Day of ʿĀshūrāʾ (10 Muḥarram)", "Sahih Muslim 1162"))
        } else if h.month == 1 && h.day == 9 {
            list.append(("tasua", "Tāsūʿāʾ (9 Muḥarram)", "Sahih Muslim 1134"))
        }
        if h.month == 12 && h.day >= 1 && h.day <= 8 {
            list.append(("dhul-hijjah", "Blessed Days of Dhul-Ḥijjah (Day \(h.day))", "Sahih al-Bukhari 969"))
        }
        if h.day >= 13 && h.day <= 15 {
            list.append(("ayyam-al-bid", "Ayyām al-Bīḍ (\(h.day) \(h.monthName))", "Tirmidhi 761 · Sahih al-Bukhari 1979"))
        }
        if weekday == 2 {
            list.append(("monday", "Monday Sunnah Fast", "Tirmidhi 747"))
        } else if weekday == 5 {
            list.append(("thursday", "Thursday Sunnah Fast", "Tirmidhi 747"))
        }
        return list
    }

    public static func reminders(now: Date, tomorrowFajr: String?) -> [FastingReminderItem] {
        var out: [FastingReminderItem] = []
        let cal = Calendar.current
        if let tomorrow = cal.date(byAdding: .day, value: 1, to: now) {
            let th = hijriParts(for: tomorrow)
            let matches = evaluateDate(tomorrow)
            if let first = matches.first {
                let suhoor = tomorrowFajr.map { "Prepare tonight; Suhoor ends at Fajr (\($0))." }
                    ?? "Prepare your intention tonight for Suhoor."
                out.append(FastingReminderItem(
                    id: "tomorrow-\(first.id)",
                    timing: "Prepare Tonight",
                    title: "Tomorrow: \(first.title)",
                    subtitle: suhoor,
                    hadithNote: first.note,
                    hijriLabel: th.formatted
                ))
            }
        }
        let todayH = hijriParts(for: now)
        if let firstToday = evaluateDate(now).first {
            out.append(FastingReminderItem(
                id: "today-\(firstToday.id)",
                timing: "Fast Today",
                title: "Today: \(firstToday.title)",
                subtitle: "Sunnah fasting day today.",
                hadithNote: firstToday.note,
                hijriLabel: todayH.formatted
            ))
        }
        return out
    }

    public static func upcoming(now: Date, days: Int = 14) -> [UpcomingFastDay] {
        let cal = Calendar.current
        let fmt = DateFormatter()
        fmt.dateFormat = "EEE, MMM d"
        var list: [UpcomingFastDay] = []
        for offset in 0...days {
            guard let d = cal.date(byAdding: .day, value: offset, to: now) else { continue }
            let matches = evaluateDate(d)
            if matches.isEmpty { continue }
            let h = hijriParts(for: d)
            list.append(UpcomingFastDay(
                dateLabel: fmt.string(from: d),
                hijriLabel: "\(h.day) \(h.monthName)",
                titles: matches.map(\.title),
                isToday: offset == 0,
                isTomorrow: offset == 1
            ))
        }
        return list
    }
}
